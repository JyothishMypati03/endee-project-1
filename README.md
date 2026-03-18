# TranscriptIQ — Video Transcript AI Chatbot

A full-stack MERN application that lets you upload video transcripts and ask questions about the content using vector semantic search + local LLM.

```
React UI → Express API → Transcript Processor → Embeddings → Endee (Vector DB) → Similarity Search → Ollama LLM → Answer
```

---

## Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 18+ | Backend & Frontend |
| Docker Desktop | Latest | Endee vector database |
| Ollama | Latest | Local LLM + embeddings |
| Git | Any | Version control |

---

## Quick Start

### 1. Clone & Install Dependencies

```bash
git clone <your-repo>
cd transcript-chatbot
npm run install:all
```

### 2. Start Endee Vector Database

```bash
docker run -d -p 8080:8080 --name endee endeeio/endee-server:latest

# Verify it's running
curl http://localhost:8080/api/v1/health
```

### 3. Start Ollama + Pull Models

```bash
# Start Ollama (if not already running as a service)
ollama serve

# Pull the embedding model
ollama pull nomic-embed-text

# Pull the LLM
ollama pull llama3
```

### 4. Configure Environment

```bash
cd backend
cp .env .env.local   # edit if needed
```

Default `.env` values:
```
PORT=5000
ENDEE_URL=http://localhost:8080
OLLAMA_URL=http://localhost:11434
EMBEDDING_MODEL=nomic-embed-text
LLM_MODEL=llama3
COLLECTION_NAME=transcript_chunks
TOP_K=5
CHUNK_SIZE=400
CHUNK_OVERLAP=50
```

### 5. Start the Backend

```bash
cd backend
npm run dev
# API running at http://localhost:5000
```

### 6. Start the Frontend

```bash
cd frontend
npm run dev
# UI running at http://localhost:3000
```

---

## Usage

### Option A: UI (Recommended)

1. Open http://localhost:3000
2. In the left sidebar, paste or upload your transcript
3. Set a video title and click **Ingest Transcript**
4. Wait for processing (embedding ~1-2 min for large transcripts)
5. Type questions in the chat box

### Option B: CLI Ingestion Script

```bash
# From project root
node scripts/ingestTranscript.js ./my-transcript.txt "My Video Title"

# Replace existing data
node scripts/ingestTranscript.js ./new-transcript.txt "New Video" --reset
```

### Option C: Direct API

```bash
# Ingest
curl -X POST http://localhost:5000/api/ingest \
  -H "Content-Type: application/json" \
  -d '{"transcript": "Your transcript text...", "videoTitle": "My Video"}'

# Chat
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"question": "What are the main topics?"}'

# Health
curl http://localhost:5000/api/health
```

---

## Supported Transcript Formats

- Plain `.txt` — raw transcript text
- `.srt` — SubRip subtitle files (timestamps auto-removed)
- `.vtt` — WebVTT caption files (timestamps auto-removed)
- Pasted text with any timestamp format

---

## Architecture Deep Dive

### Ingestion Pipeline

```
Raw Transcript
     ↓
cleanTranscript()    ← removes timestamps, HTML, special chars
     ↓
splitIntoChunks()    ← 400 words/chunk, 50-word overlap, sentence-aware
     ↓
generateEmbedding()  ← nomic-embed-text via Ollama /api/embeddings
     ↓
insertVectors()      ← stored in Endee with metadata
```

### Query Pipeline

```
User Question
     ↓
generateEmbedding()  ← same model, same vector space
     ↓
similaritySearch()   ← cosine similarity in Endee, top K=5
     ↓
buildPrompt()        ← context + question template
     ↓
Ollama /api/generate ← llama3, temperature=0.3
     ↓
Answer + Sources
```

### Project Structure

```
project-root/
├── backend/
│   ├── server.js              ← Express app entry point
│   ├── .env                   ← Environment variables
│   ├── config/
│   │   └── envConfig.js       ← Centralized config
│   ├── routes/
│   │   └── chatRoutes.js      ← POST /ingest, POST /chat, GET /health
│   └── services/
│       ├── transcriptProcessor.js  ← Clean + chunk text
│       ├── embeddingService.js     ← Ollama embeddings
│       ├── vectorService.js        ← Endee CRUD + search
│       └── llmService.js           ← Ollama generate + stream
├── frontend/
│   ├── src/
│   │   ├── App.jsx                 ← Main layout, state management
│   │   ├── components/
│   │   │   ├── ChatWindow.jsx      ← Message list + empty state
│   │   │   ├── MessageBubble.jsx   ← User/AI message + sources
│   │   │   ├── InputBox.jsx        ← Textarea + send button
│   │   │   ├── IngestPanel.jsx     ← Sidebar ingestion form
│   │   │   └── StatusBar.jsx       ← Service health indicators
│   │   └── utils/
│   │       └── api.js              ← Axios API calls
│   └── vite.config.js
├── scripts/
│   └── ingestTranscript.js    ← CLI ingestion script
├── docker-compose.yml         ← Full-stack Docker deployment
└── README.md
```

---

## Docker Compose (Full Stack)

```bash
# Make sure Ollama is running on host first
ollama serve

# Start everything
docker-compose up -d

# App: http://localhost:3000
# API: http://localhost:5000
# Endee: http://localhost:8080
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `Cannot connect to Endee` | Run `docker start endee` or re-run docker command |
| `Cannot connect to Ollama` | Run `ollama serve` |
| `Model not found` | Run `ollama pull nomic-embed-text` and `ollama pull llama3` |
| Slow responses | Normal — llama3 on CPU takes 30-90s. Use llama3.2 for speed |
| Empty answers | Check collection: `curl http://localhost:5000/api/collection` |
| Large transcripts fail | Increase `multer` limit in `chatRoutes.js` |

---

## Customization

### Use a different LLM

```env
LLM_MODEL=mistral         # smaller, faster
LLM_MODEL=llama3.2        # newest
LLM_MODEL=phi3            # Microsoft Phi-3
```

### Use a different embedding model

```env
EMBEDDING_MODEL=mxbai-embed-large   # better quality
EMBEDDING_MODEL=all-minilm          # faster
```

### Adjust chunking

```env
CHUNK_SIZE=300     # smaller chunks = more precise retrieval
CHUNK_OVERLAP=100  # more overlap = better continuity
TOP_K=8            # retrieve more context
```

---

## API Reference

### `POST /api/ingest`

| Field | Type | Description |
|-------|------|-------------|
| `transcript` | string | Raw transcript text |
| `videoTitle` | string | Label for the video |
| `file` | File | `.txt/.srt/.vtt` upload (alternative to `transcript`) |
| `reset` | string | `"true"` to delete existing collection first |

**Response:**
```json
{
  "success": true,
  "stats": {
    "videoTitle": "My Lecture",
    "chunksCreated": 24,
    "embeddingDimension": 768,
    "totalWords": 9231
  }
}
```

### `POST /api/chat`

| Field | Type | Description |
|-------|------|-------------|
| `question` | string | User's question |
| `topK` | number | Number of chunks to retrieve (default: 5) |

**Response:**
```json
{
  "answer": "According to the transcript...",
  "sources": [
    {
      "videoTitle": "My Lecture",
      "chunkIndex": 3,
      "score": 0.9124,
      "preview": "First 150 chars of chunk..."
    }
  ]
}
```
