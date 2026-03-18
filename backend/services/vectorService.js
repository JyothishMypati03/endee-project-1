import axios from 'axios';
import { config } from '../config/envConfig.js';

const endeeClient = axios.create({
  baseURL: config.endeeUrl,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Check if Endee server is healthy.
 */
export async function checkHealth() {
  try {
    const res = await endeeClient.get('/api/v1/health');
    return res.data;
  } catch (error) {
    throw new Error(
      `Cannot connect to Endee at ${config.endeeUrl}. ` +
      `Make sure Docker is running: docker run -p 8080:8080 endeeio/endee-server:latest`
    );
  }
}

/**
 * Create a collection (if it doesn't already exist).
 * Endee expects: { name, dimension }
 * The dimension should match your embedding model output.
 * nomic-embed-text → 768 dims; llama3 embeddings → 4096 dims.
 * We'll pass dimension dynamically from the first embedding.
 */
export async function ensureCollection(dimension) {
  try {
    // Try to get existing collection
    await endeeClient.get(`/api/v1/collections/${config.collectionName}`);
    console.log(`Collection "${config.collectionName}" already exists.`);
  } catch (error) {
    if (error.response?.status === 404) {
      // Create it
      await endeeClient.post('/api/v1/collections', {
        name: config.collectionName,
        dimension,
      });
      console.log(`Created collection "${config.collectionName}" with dimension ${dimension}.`);
    } else {
      throw error;
    }
  }
}

/**
 * Insert a batch of vectors into the collection.
 * Each item: { id, vector, metadata }
 */
export async function insertVectors(items) {
  const payload = items.map(({ id, vector, metadata }) => ({
    id,
    vector,
    metadata,
  }));

  const res = await endeeClient.post(
    `/api/v1/collections/${config.collectionName}/vectors`,
    { vectors: payload }
  );

  return res.data;
}

/**
 * Perform a similarity search in the collection.
 * Returns top K results with metadata and score.
 */
export async function similaritySearch(queryVector, topK = config.topK) {
  const res = await endeeClient.post(
    `/api/v1/collections/${config.collectionName}/search`,
    {
      vector: queryVector,
      top_k: topK,
    }
  );

  return res.data?.results || [];
}

/**
 * List all collections.
 */
export async function listCollections() {
  const res = await endeeClient.get('/api/v1/collections');
  return res.data?.collections || [];
}

/**
 * Delete all vectors in the collection (for re-ingestion).
 */
export async function deleteCollection() {
  try {
    await endeeClient.delete(`/api/v1/collections/${config.collectionName}`);
    console.log(`Deleted collection "${config.collectionName}".`);
  } catch (error) {
    if (error.response?.status !== 404) throw error;
  }
}

/**
 * Get stats/info about the collection.
 */
export async function getCollectionInfo() {
  try {
    const res = await endeeClient.get(`/api/v1/collections/${config.collectionName}`);
    return res.data;
  } catch {
    return null;
  }
}

