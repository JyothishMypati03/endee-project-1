import { config } from '../config/envConfig.js';

/**
 * Remove timestamps in formats like:
 *   [00:01:23] or (00:01:23) or 00:01:23 --> 00:02:00
 *   or WebVTT/SRT headers
 */
function removeTimestamps(text) {
  return text
    .replace(/\[?\(?\d{1,2}:\d{2}(:\d{2})?\)?\]?/g, '')           // [HH:MM:SS] or (HH:MM:SS)
    .replace(/\d{1,2}:\d{2}(:\d{2})?,\d{3}\s*-->\s*\d{1,2}:\d{2}(:\d{2})?,\d{3}/g, '') // SRT arrows
    .replace(/\d{2}:\d{2}:\d{2}\.\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}\.\d{3}/g, '') // WebVTT
    .replace(/^\d+\s*$/gm, '')                                        // SRT index numbers
    .replace(/^WEBVTT.*$/gm, '')                                      // WebVTT header
    .replace(/^NOTE.*$/gm, '');                                       // WebVTT notes
}

/**
 * Clean transcript text:
 * - Remove timestamps
 * - Remove HTML tags
 * - Normalize whitespace
 * - Remove repeated fillers optionally
 */
export function cleanTranscript(text) {
  let cleaned = removeTimestamps(text);

  // Remove HTML tags
  cleaned = cleaned.replace(/<[^>]+>/g, '');

  // Remove special characters except sentence punctuation
  cleaned = cleaned.replace(/[^\w\s.,!?'"()\-:;]/g, ' ');

  // Normalize multiple spaces/newlines
  cleaned = cleaned.replace(/[ \t]+/g, ' ');
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');

  return cleaned.trim();
}

/**
 * Split text into overlapping word-based chunks.
 * chunkSize: target words per chunk
 * overlap:   words shared between consecutive chunks
 */
export function splitIntoChunks(text, chunkSize = config.chunkSize, overlap = config.chunkOverlap) {
  // Split into sentences first for cleaner boundaries
  const sentences = text
    .replace(/([.!?])\s+/g, '$1\n')
    .split('\n')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  const chunks = [];
  let currentWords = [];
  let currentSentences = [];

  for (const sentence of sentences) {
    const words = sentence.split(/\s+/);
    currentWords.push(...words);
    currentSentences.push(sentence);

    if (currentWords.length >= chunkSize) {
      chunks.push(currentSentences.join(' '));
      
      // Keep overlap words for next chunk
      const overlapSentences = [];
      let overlapWordCount = 0;
      for (let i = currentSentences.length - 1; i >= 0; i--) {
        const sentWords = currentSentences[i].split(/\s+/).length;
        if (overlapWordCount + sentWords <= overlap) {
          overlapSentences.unshift(currentSentences[i]);
          overlapWordCount += sentWords;
        } else {
          break;
        }
      }

      currentSentences = overlapSentences;
      currentWords = overlapSentences.join(' ').split(/\s+/).filter(w => w.length > 0);
    }
  }

  // Push remaining text
  if (currentWords.length > 10) {
    chunks.push(currentSentences.join(' '));
  }

  return chunks.filter(c => c.trim().length > 0);
}

/**
 * Full pipeline: clean + chunk a raw transcript
 */
export function processTranscript(rawText, videoTitle = 'Untitled Video') {
  const cleaned = cleanTranscript(rawText);
  const chunks = splitIntoChunks(cleaned);

  return chunks.map((text, index) => ({
    chunkId: `${videoTitle.replace(/\s+/g, '_')}_chunk_${index}`,
    videoTitle,
    chunkIndex: index,
    totalChunks: chunks.length,
    text,
    wordCount: text.split(/\s+/).length,
  }));
}

