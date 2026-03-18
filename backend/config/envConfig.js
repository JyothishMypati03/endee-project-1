import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  endeeUrl: process.env.ENDEE_URL || 'http://localhost:8080',
  ollamaUrl: process.env.OLLAMA_URL || 'http://localhost:11434',
  embeddingModel: process.env.EMBEDDING_MODEL || 'nomic-embed-text',
  llmModel: process.env.LLM_MODEL || 'llama3',
  collectionName: process.env.COLLECTION_NAME || 'transcript_chunks',
  topK: parseInt(process.env.TOP_K) || 5,
  chunkSize: parseInt(process.env.CHUNK_SIZE) || 400,
  chunkOverlap: parseInt(process.env.CHUNK_OVERLAP) || 50,
};

