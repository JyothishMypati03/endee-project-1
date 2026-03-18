import { useState } from 'react';

function ScoreBar({ score }) {
  const pct = Math.round(score * 100);
  return (
    <div className="flex items-center gap-2 mt-1">
      <div className="flex-1 h-1 rounded-full bg-ink-700 overflow-hidden">
        <div
          className="h-full rounded-full bg-amber-500 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-amber-500/80 font-mono">{pct}%</span>
    </div>
  );
}

function SourceCard({ source, index }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="source-card bg-ink-800 border border-ink-600 rounded-lg p-3 cursor-pointer"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex-shrink-0 w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 text-xs flex items-center justify-center font-mono font-bold">
            {index + 1}
          </span>
          <span className="text-xs text-amber-300/80 truncate font-medium">
            {source.videoTitle}
          </span>
          {source.chunkIndex !== undefined && (
            <span className="text-xs text-ink-600 font-mono">§{source.chunkIndex + 1}</span>
          )}
        </div>
        <svg
          className={`flex-shrink-0 w-3 h-3 text-ink-600 transition-transform ${expanded ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      <ScoreBar score={source.score} />

      {expanded && (
        <p className="mt-2 text-xs text-ink-400/80 leading-relaxed border-t border-ink-700 pt-2">
          {source.preview}
        </p>
      )}
    </div>
  );
}

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  const isError = message.role === 'error';

  return (
    <div className={`flex gap-3 animate-fadeInUp ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className={`
        flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
        ${isUser
          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
          : isError
          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
          : 'bg-sage-500/20 text-sage-400 border border-sage-500/30'
        }
      `}>
        {isUser ? 'U' : isError ? '!' : 'AI'}
      </div>

      {/* Content */}
      <div className={`flex-1 min-w-0 ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-2`}>
        <div className={`
          max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed
          ${isUser
            ? 'bg-amber-500/15 border border-amber-500/25 text-amber-50 rounded-tr-sm'
            : isError
            ? 'bg-red-500/10 border border-red-500/20 text-red-300 rounded-tl-sm'
            : 'bg-ink-800 border border-ink-600/60 text-ink-100 rounded-tl-sm'
          }
        `}>
          {message.content}
        </div>

        {/* Sources */}
        {message.sources?.length > 0 && (
          <div className="max-w-[85%] w-full space-y-1">
            <p className="text-xs text-ink-600 uppercase tracking-widest font-medium px-1">
              Sources
            </p>
            {message.sources.map((source, i) => (
              <SourceCard key={i} source={source} index={i} />
            ))}
          </div>
        )}

        {/* Timestamp */}
        {message.timestamp && (
          <span className="text-xs text-ink-600 px-1">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>
    </div>
  );
}

