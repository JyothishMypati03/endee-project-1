import { useState, useRef } from 'react';
import { ingestTranscript } from '../utils/api';

export default function IngestPanel({ onIngested, collectionInfo }) {
  const [mode, setMode] = useState('text'); // 'text' | 'file'
  const [transcript, setTranscript] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [file, setFile] = useState(null);
  const [reset, setReset] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  const hasCollection = collectionInfo?.collection;

  const handleIngest = async () => {
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const data = await ingestTranscript({
        transcript: mode === 'text' ? transcript : '',
        videoTitle,
        file: mode === 'file' ? file : null,
        reset,
      });
      setResult(data);
      onIngested(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = !loading && (
    (mode === 'text' && transcript.trim().length > 50) ||
    (mode === 'file' && file)
  );

  return (
    <div className="space-y-5">
      {/* Collection status */}
      {hasCollection && (
        <div className="flex items-center gap-2 px-3 py-2 bg-sage-500/10 border border-sage-500/20 rounded-lg text-xs text-sage-400">
          <div className="w-2 h-2 rounded-full bg-sage-400 animate-pulse" />
          Transcript already loaded · {collectionInfo.collection?.vectors_count || '?'} chunks indexed
        </div>
      )}

      {/* Mode toggle */}
      <div className="flex gap-1 p-1 bg-ink-800 rounded-lg">
        {['text', 'file'].map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`
              flex-1 py-2 text-xs font-medium rounded-md transition-all capitalize
              ${mode === m
                ? 'bg-ink-700 text-amber-400 shadow-sm'
                : 'text-ink-500 hover:text-ink-300'
              }
            `}
          >
            {m === 'text' ? '✏️ Paste Text' : '📁 Upload File'}
          </button>
        ))}
      </div>

      {/* Video title */}
      <div>
        <label className="block text-xs text-ink-500 uppercase tracking-widest mb-2">
          Video Title
        </label>
        <input
          type="text"
          value={videoTitle}
          onChange={e => setVideoTitle(e.target.value)}
          placeholder="e.g. Machine Learning Lecture 1"
          className="
            w-full bg-ink-800 border border-ink-600 rounded-lg px-3 py-2.5
            text-sm text-ink-100 placeholder-ink-600
            focus:outline-none focus:border-amber-500/50
            transition-colors
          "
        />
      </div>

      {/* Text input */}
      {mode === 'text' && (
        <div>
          <label className="block text-xs text-ink-500 uppercase tracking-widest mb-2">
            Transcript Text
          </label>
          <textarea
            value={transcript}
            onChange={e => setTranscript(e.target.value)}
            placeholder="Paste your video transcript here. Timestamps will be automatically removed..."
            rows={8}
            className="
              w-full bg-ink-800 border border-ink-600 rounded-lg px-3 py-2.5
              text-sm text-ink-100 placeholder-ink-600
              focus:outline-none focus:border-amber-500/50
              transition-colors font-mono text-xs leading-relaxed
              resize-y
            "
          />
          {transcript && (
            <p className="text-xs text-ink-600 mt-1 text-right">
              {transcript.split(/\s+/).filter(Boolean).length} words
            </p>
          )}
        </div>
      )}

      {/* File input */}
      {mode === 'file' && (
        <div>
          <label className="block text-xs text-ink-500 uppercase tracking-widest mb-2">
            Transcript File (.txt, .srt, .vtt)
          </label>
          <div
            onClick={() => fileRef.current?.click()}
            className="
              border-2 border-dashed border-ink-600 rounded-lg p-6
              flex flex-col items-center gap-2 cursor-pointer
              hover:border-amber-500/40 hover:bg-amber-500/5
              transition-all
            "
          >
            <svg className="w-8 h-8 text-ink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="text-sm text-ink-500">
              {file ? file.name : 'Click to browse or drag & drop'}
            </span>
            {file && (
              <span className="text-xs text-ink-600">
                {(file.size / 1024).toFixed(1)} KB
              </span>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.srt,.vtt"
            className="hidden"
            onChange={e => setFile(e.target.files[0])}
          />
        </div>
      )}

      {/* Reset option */}
      {hasCollection && (
        <label className="flex items-center gap-2 cursor-pointer group">
          <div
            onClick={() => setReset(!reset)}
            className={`
              w-9 h-5 rounded-full transition-all relative
              ${reset ? 'bg-amber-500' : 'bg-ink-700'}
            `}
          >
            <div className={`
              absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all
              ${reset ? 'left-4' : 'left-0.5'}
            `} />
          </div>
          <span className="text-xs text-ink-500 group-hover:text-ink-400 transition-colors">
            Replace existing transcript
          </span>
        </label>
      )}

      {/* Submit */}
      <button
        onClick={handleIngest}
        disabled={!canSubmit}
        className="
          w-full py-3 rounded-lg
          bg-amber-500 hover:bg-amber-400
          disabled:opacity-40 disabled:cursor-not-allowed
          text-ink-900 text-sm font-semibold
          transition-all duration-200 active:scale-[0.98]
          shadow-lg shadow-amber-500/20
        "
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Processing & Embedding…
          </span>
        ) : 'Ingest Transcript'}
      </button>

      {/* Result */}
      {result && (
        <div className="bg-sage-500/10 border border-sage-500/20 rounded-lg p-3 text-xs space-y-1 animate-fadeInUp">
          <p className="text-sage-400 font-semibold">✓ Ingestion complete</p>
          <p className="text-ink-500">{result.stats?.chunksCreated} chunks · {result.stats?.totalWords?.toLocaleString()} words · {result.stats?.embeddingDimension}d vectors</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-xs text-red-400 animate-fadeInUp">
          {error}
        </div>
      )}
    </div>
  );
}

