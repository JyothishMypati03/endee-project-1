import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';

function TypingIndicator() {
  return (
    <div className="flex gap-3 animate-fadeInUp">
      <div className="w-8 h-8 rounded-full bg-sage-500/20 text-sage-400 border border-sage-500/30 flex items-center justify-center text-xs font-bold flex-shrink-0">
        AI
      </div>
      <div className="bg-ink-800 border border-ink-600/60 rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex gap-1.5 items-center h-4">
          <div className="typing-dot" />
          <div className="typing-dot" />
          <div className="typing-dot" />
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 py-12">
      <div className="relative">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
          <svg className="w-8 h-8 text-amber-500/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 flex items-center justify-center">
          <svg className="w-2.5 h-2.5 text-ink-900" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
        </div>
      </div>

      <div className="text-center max-w-xs">
        <h3 className="font-display text-lg text-ink-100 mb-2">
          Ask about your transcript
        </h3>
        <p className="text-sm text-ink-500 leading-relaxed">
          Ingest a video transcript using the panel on the left, then ask any question about its content.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2 w-full max-w-sm">
        {[
          'What are the main topics covered?',
          'Summarize the key points',
          'What was said about [topic]?',
        ].map((suggestion, i) => (
          <div
            key={i}
            className="px-3 py-2 bg-ink-800/60 border border-ink-700 rounded-lg text-xs text-ink-500 text-center"
          >
            "{suggestion}"
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ChatWindow({ messages, isTyping }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  if (messages.length === 0 && !isTyping) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-5">
      {messages.map((msg, i) => (
        <MessageBubble key={i} message={msg} />
      ))}
      {isTyping && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  );
}

