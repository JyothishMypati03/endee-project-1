import axios from 'axios';
import { config } from '../config/envConfig.js';

/**
 * Build the RAG prompt from retrieved context chunks + user question.
 */
function buildPrompt(contextChunks, question) {
  const context = contextChunks
    .map((chunk, i) => `[Segment ${i + 1} from "${chunk.videoTitle || 'transcript'}"]\n${chunk.text}`)
    .join('\n\n---\n\n');

  return `You are an intelligent assistant that answers questions based on video transcript content.

Use ONLY the transcript segments provided below to answer the question. If the answer cannot be found in the segments, say "I couldn't find information about that in the transcript."

Be concise, clear, and accurate. Quote or reference specific parts of the transcript when helpful.

TRANSCRIPT SEGMENTS:
${context}

QUESTION: ${question}

ANSWER:`;
}

/**
 * Send a prompt to Ollama and return the generated answer.
 * Uses streaming: false for simplicity; set stream:true for SSE support.
 */
export async function generateAnswer(contextChunks, question) {
  const prompt = buildPrompt(contextChunks, question);

  try {
    const response = await axios.post(
      `${config.ollamaUrl}/api/generate`,
      {
        model: config.llmModel,
        prompt,
        stream: false,
        options: {
          temperature: 0.3,
          top_p: 0.9,
          num_predict: 512,
        },
      },
      { timeout: 120000 } // LLM can be slow
    );

    const answer = response.data?.response?.trim();
    if (!answer) throw new Error('Empty response from LLM');

    return answer;
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      throw new Error(
        `Cannot connect to Ollama at ${config.ollamaUrl}. ` +
        `Make sure it's running: ollama serve`
      );
    }
    if (error.response?.status === 404) {
      throw new Error(
        `Model "${config.llmModel}" not found. ` +
        `Pull it first: ollama pull ${config.llmModel}`
      );
    }
    throw new Error(`LLM generation failed: ${error.message}`);
  }
}

/**
 * Stream answer from Ollama (for SSE endpoints).
 * Calls onToken(tokenText) for each streamed token.
 */
export async function streamAnswer(contextChunks, question, onToken) {
  const prompt = buildPrompt(contextChunks, question);

  const response = await axios.post(
    `${config.ollamaUrl}/api/generate`,
    {
      model: config.llmModel,
      prompt,
      stream: true,
      options: { temperature: 0.3, top_p: 0.9, num_predict: 512 },
    },
    { responseType: 'stream', timeout: 120000 }
  );

  return new Promise((resolve, reject) => {
    let fullText = '';

    response.data.on('data', (chunk) => {
      try {
        const lines = chunk.toString().split('\n').filter(l => l.trim());
        for (const line of lines) {
          const parsed = JSON.parse(line);
          if (parsed.response) {
            fullText += parsed.response;
            onToken(parsed.response);
          }
          if (parsed.done) resolve(fullText);
        }
      } catch {
        // partial JSON, ignore
      }
    });

    response.data.on('error', reject);
  });
}

/**
 * Check if Ollama LLM model is available.
 */
export async function checkLLMModel() {
  try {
    const response = await axios.get(`${config.ollamaUrl}/api/tags`, { timeout: 5000 });
    const models = response.data?.models || [];
    return models.some(m => m.name.startsWith(config.llmModel));
  } catch {
    return false;
  }
}

