import express from 'express';
import multer from 'multer';
import { processTranscript } from '../services/transcriptProcessor.js';
import { generateEmbedding, generateEmbeddingsForChunks } from '../services/embeddingService.js';
import {
  ensureCollection,
  insertVectors,
  similaritySearch,
  getCollectionInfo,
  deleteCollection,
  checkHealth,
} from '../services/vectorService.js';
import { generateAnswer } from '../services/llmService.js';
import { config } from '../config/envConfig.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// ─── Health check ─────────────────────────────────────────────
router.get('/health', async (req, res) => {
  const status = { backend: 'ok', endee: 'unknown', ollama: 'unknown' };

  try {
    await checkHealth();
    status.endee = 'ok';
  } catch (e) {
    status.endee = e.message;
  }

  try {
    const { default: axios } = await import('axios');
    await axios.get(`${config.ollamaUrl}/api/tags`, { timeout: 3000 });
    status.ollama = 'ok';
  } catch (e) {
    status.ollama = 'unavailable';
  }

  res.json(status);
});

// ─── Collection info ──────────────────────────────────────────
router.get('/collection', async (req, res) => {
  try {
    const info = await getCollectionInfo();
    res.json({ collection: info });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── Ingest transcript ────────────────────────────────────────
router.post('/ingest', upload.single('file'), async (req, res) => {
  try {
    let transcriptText = req.body.transcript || '';
    const videoTitle = req.body.videoTitle || 'Untitled Video';
    const resetCollection = req.body.reset === 'true';

    // Handle file upload
    if (req.file) {
      transcriptText = req.file.buffer.toString('utf-8');
    }

    if (!transcriptText.trim()) {
      return res.status(400).json({ error: 'Transcript text is required.' });
    }

    if (transcriptText.length < 50) {
      return res.status(400).json({ error: 'Transcript is too short to process.' });
    }

    // 1. Process transcript → chunks
    const chunks = processTranscript(transcriptText, videoTitle);
    if (chunks.length === 0) {
      return res.status(400).json({ error: 'No processable content found in transcript.' });
    }

    // 2. Generate embeddings
    let processed = 0;
    const chunksWithEmbeddings = await generateEmbeddingsForChunks(chunks, (done, total) => {
      processed = done;
      console.log(`Embedded ${done}/${total} chunks...`);
    });

    // 3. Ensure collection exists (dimension from first embedding)
    const dimension = chunksWithEmbeddings[0].embedding.length;

    if (resetCollection) {
      await deleteCollection();
    }

    await ensureCollection(dimension);

    // 4. Insert vectors
    const vectors = chunksWithEmbeddings.map(({ chunk, embedding }) => ({
      id: chunk.chunkId,
      vector: embedding,
      metadata: {
        text: chunk.text,
        videoTitle: chunk.videoTitle,
        chunkIndex: chunk.chunkIndex,
        totalChunks: chunk.totalChunks,
        wordCount: chunk.wordCount,
      },
    }));

    await insertVectors(vectors);

    res.json({
      success: true,
      message: `Successfully ingested "${videoTitle}"`,
      stats: {
        videoTitle,
        chunksCreated: chunks.length,
        embeddingDimension: dimension,
        totalWords: chunks.reduce((acc, c) => acc + c.wordCount, 0),
      },
    });
  } catch (error) {
    console.error('Ingest error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ─── Chat / Q&A ───────────────────────────────────────────────
router.post('/chat', async (req, res) => {
  try {
    const { question, topK } = req.body;

    if (!question?.trim()) {
      return res.status(400).json({ error: 'Question is required.' });
    }

    // 1. Embed the question
    const questionEmbedding = await generateEmbedding(question);

    // 2. Search for relevant chunks
    const searchResults = await similaritySearch(questionEmbedding, topK || config.topK);

    if (searchResults.length === 0) {
      return res.json({
        answer: "I couldn't find any relevant content in the transcript to answer your question. Please make sure a transcript has been ingested.",
        sources: [],
      });
    }

    // 3. Prepare context from results
    const contextChunks = searchResults.map(r => ({
      text: r.metadata?.text || r.text || '',
      videoTitle: r.metadata?.videoTitle || 'transcript',
      score: r.score || r.similarity || 0,
      chunkIndex: r.metadata?.chunkIndex,
    }));

    // 4. Generate answer
    const answer = await generateAnswer(contextChunks, question);

    res.json({
      answer,
      sources: contextChunks.map(c => ({
        videoTitle: c.videoTitle,
        chunkIndex: c.chunkIndex,
        score: parseFloat(c.score.toFixed(4)),
        preview: c.text.substring(0, 150) + '...',
      })),
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;

