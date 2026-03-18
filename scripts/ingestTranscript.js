/**
 * Standalone ingestion script.
 * Usage: node scripts/ingestTranscript.js <transcript_file.txt> [video_title]
 * 
 * Example:
 *   node scripts/ingestTranscript.js ./transcripts/lecture1.txt "Machine Learning Lecture 1"
 */

import fs from 'fs';
import path from 'path';
import axios from 'axios';

const API_URL = process.env.API_URL || 'http://localhost:5000';

async function ingest(filePath, videoTitle) {
  const absolutePath = path.resolve(filePath);

  if (!fs.existsSync(absolutePath)) {
    console.error(`❌ File not found: ${absolutePath}`);
    process.exit(1);
  }

  const transcript = fs.readFileSync(absolutePath, 'utf-8');
  const title = videoTitle || path.basename(filePath, path.extname(filePath));

  console.log(`\n📄 Ingesting: ${title}`);
  console.log(`   File: ${absolutePath}`);
  console.log(`   Size: ${transcript.length} characters\n`);

  try {
    const response = await axios.post(`${API_URL}/api/ingest`, {
      transcript,
      videoTitle: title,
      reset: process.argv.includes('--reset') ? 'true' : 'false',
    });

    const { stats } = response.data;
    console.log('✅ Ingestion successful!');
    console.log(`   Chunks created:      ${stats.chunksCreated}`);
    console.log(`   Total words:         ${stats.totalWords}`);
    console.log(`   Embedding dimension: ${stats.embeddingDimension}\n`);
  } catch (error) {
    const msg = error.response?.data?.error || error.message;
    console.error(`❌ Ingestion failed: ${msg}`);
    process.exit(1);
  }
}

const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (args.length < 1) {
  console.log('Usage: node scripts/ingestTranscript.js <file.txt> [video_title] [--reset]');
  process.exit(1);
}

ingest(args[0], args[1]);

