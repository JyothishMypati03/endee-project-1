import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  timeout: 120000,
});

export async function checkHealth() {
  const res = await api.get('/api/health');
  return res.data;
}

export async function getCollectionInfo() {
  const res = await api.get('/api/collection');
  return res.data;
}

export async function sendChatMessage(question) {
  const res = await api.post('/api/chat', { question });
  return res.data;
}

export async function ingestTranscript({ transcript, videoTitle, file, reset }) {
  if (file) {
    const form = new FormData();
    form.append('file', file);
    if (videoTitle) form.append('videoTitle', videoTitle);
    if (reset) form.append('reset', 'true');

    const res = await api.post('/api/ingest', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  }

  const res = await api.post('/api/ingest', {
    transcript,
    videoTitle,
    reset: reset ? 'true' : 'false',
  });
  return res.data;
}

