import express from 'express';
import cors from 'cors';
import { config } from './config/envConfig.js';
import chatRoutes from './routes/chatRoutes.js';

const app = express();

// ─── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Routes ───────────────────────────────────────────────────
app.use('/api', chatRoutes);

// ─── Root ─────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    name: 'Transcript Chatbot API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      ingest: 'POST /api/ingest',
      chat: 'POST /api/chat',
      collection: 'GET /api/collection',
    },
  });
});

// ─── Error handler ────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// ─── Start ────────────────────────────────────────────────────
app.listen(config.port, () => {
  console.log(`\n🚀 Transcript Chatbot API running on http://localhost:${config.port}`);
  console.log(`📚 Endee vector DB: ${config.endeeUrl}`);
  console.log(`🤖 Ollama LLM: ${config.ollamaUrl} (model: ${config.llmModel})`);
  console.log(`🔤 Embedding model: ${config.embeddingModel}\n`);
});

