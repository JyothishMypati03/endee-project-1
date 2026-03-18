import { useState, useRef, useEffect } from 'react';

export default function InputBox({ onSend, disabled }) {
  const [value, setValue] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!disabled && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [disabled]);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex items-end gap-3">
      <div className="flex-1 relative">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? 'Waiting for response…' : 'Ask anything about the transcript…'}
          disabled={disabled}
          rows={1}
          className="
            w-full bg-ink-800 border border-ink-600 rounded-xl px-4 py-3
            text-sm text-ink-100 placeholder-ink-600
            focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-all duration-200
            max-h-36 overflow-y-auto
            leading-relaxed
          "
          style={{ minHeight: '46px' }}
        />
      </div>

      <button
        onClick={handleSend}
        disabled={disabled || !value.trim()}
        className="
          flex-shrink-0 w-11 h-11 rounded-xl
          bg-amber-500 hover:bg-amber-400
          disabled:opacity-40 disabled:cursor-not-allowed
          flex items-center justify-center
          transition-all duration-200
          active:scale-95
          shadow-lg shadow-amber-500/20
        "
      >
        {disabled ? (
          <svg className="w-4 h-4 text-ink-900 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : (
          <svg className="w-4 h-4 text-ink-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        )}
      </button>
    </div>
  );
}

