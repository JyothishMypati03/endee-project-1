import axios from 'axios';
import { config } from '../config/envConfig.js';

/**
 * Generate an embedding vector for a single text string
 * using the Ollama embedding endpoint.
 */
export async function generateEmbedding(text) {
  try {
    const response = await axios.post(
      `${config.ollamaUrl}/api/embeddings`,
      {
        model: config.embeddingModel,
        prompt: text,
      },
      { timeout: 30000 }
    );

    if (!response.data?.embedding) {
      throw new Error('No embedding returned from Ollama');
    }

    return response.data.embedding;
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      throw new Error(
        `Cannot connect to Ollama at ${config.ollamaUrl}. ` +
        `Make sure Ollama is running: ollama serve`
      );
    }
    throw new Error(`Embedding generation failed: ${error.message}`);
  }
}

/**
 * Generate embeddings for multiple chunks with a progress callback.
 * Returns array of { chunk, embedding } objects.
 */
export async function generateEmbeddingsForChunks(chunks, onProgress = null) {
  const results = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const embedding = await generateEmbedding(chunk.text);
    results.push({ chunk, embedding });

    if (onProgress) {
      onProgress(i + 1, chunks.length);
    }
  }

  return results;
}

/**
 * Check that Ollama is running and the embedding model is available.
 */
export async function checkEmbeddingModel() {
  try {
    const response = await axios.get(`${config.ollamaUrl}/api/tags`, { timeout: 5000 });
    const models = response.data?.models || [];
    const hasModel = models.some(m => m.name.startsWith(config.embeddingModel));

    if (!hasModel) {
      console.warn(
        `Warning: Model "${config.embeddingModel}" not found. ` +
        `Run: ollama pull ${config.embeddingModel}`
      );
    }

    return hasModel;
  } catch {
    return false;
  }
}

