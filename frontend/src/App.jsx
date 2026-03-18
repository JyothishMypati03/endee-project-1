import { useState, useEffect, useRef } from 'react';
import ChatWindow from './components/ChatWindow';
import InputBox from './components/InputBox';
import IngestPanel from './components/IngestPanel';
import StatusBar from './components/StatusBar';
import { sendChatMessage, checkHealth, getCollectionInfo } from './utils/api';

export default function App() {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [health, setHealth] = useState(null);
  const [collectionInfo, setCollectionInfo] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('ingest'); // 'ingest' | 'settings'
  const chatRef = useRef(null);

  // Poll health on mount
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const [h, c] = await Promise.all([checkHealth(), getCollectionInfo()]);
        setHealth(h);
        setCollectionInfo(c);
      } catch {
        setHealth({ backend: 'unavailable', endee: 'unavailable', ollama: 'unavailable' });
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSend = async (question) => {
    setMessages(prev => [
      ...prev,
      { role: 'user', content: question, timestamp: Date.now() },
    ]);
    setIsTyping(true);

    try {
      const data = await sendChatMessage(question);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: data.answer,
          sources: data.sources || [],
          timestamp: Date.now(),
        },
      ]);
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Something went wrong.';
      setMessages(prev => [
        ...prev,
        { role: 'error', content: `Error: ${msg}`, timestamp: Date.now() },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleIngested = async (data) => {
    setMessages(prev => [
      ...prev,
      {
        role: 'assistant',
        content: `✓ "${data.stats?.videoTitle}" has been ingested successfully. ${data.stats?.chunksCreated} transcript segments are now ready for search. Ask me anything about it!`,
        timestamp: Date.now(),
      },
    ]);
    // Refresh collection info
    try {
      const c = await getCollectionInfo();
      setCollectionInfo(c);
    } catch { /* ignore */ }
  };

  const clearChat = () => setMessages([]);

  return (
    <div className="grain flex h-screen overflow-hidden bg-ink-950">

      {/* ── Sidebar ──────────────────────────────── */}
      <aside className={`
        flex-shrink-0 flex flex-col border-r border-ink-800
        transition-all duration-300 overflow-hidden
        ${sidebarOpen ? 'w-80' : 'w-0'}
      `}>
        <div className="flex flex-col h-full min-w-80">
          {/* Sidebar header */}
          <div className="px-5 py-4 border-b border-ink-800">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500 flex items-center justify-center">
                <svg className="w-4 h-4 text-ink-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                    d="M15 10l4.553-2.069A1 1 0 0121 8.82V15.18a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h1 className="font-display text-base text-ink-100 leading-tight">TranscriptIQ</h1>
                <p className="text-xs text-ink-600">Video Q&A Engine</p>
              </div>
            </div>
          </div>

          {/* Sidebar tabs */}
          <div className="flex gap-0.5 p-2 border-b border-ink-800">
            {[
              { id: 'ingest', label: 'Ingest', icon: '⬆' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-medium transition-all
                  ${activeTab === tab.id
                    ? 'bg-ink-700 text-amber-400'
                    : 'text-ink-500 hover:text-ink-300'
                  }
                `}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Sidebar content */}
          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'ingest' && (
              <IngestPanel onIngested={handleIngested} collectionInfo={collectionInfo} />
            )}
          </div>

          {/* Sidebar footer: status */}
          <div className="px-4 py-3 border-t border-ink-800">
            <StatusBar health={health} />
          </div>
        </div>
      </aside>

      {/* ── Main chat area ────────────────────────── */}
      <main className="flex-1 flex flex-col min-w-0">

        {/* Top bar */}
        <header className="flex items-center justify-between px-5 py-3 border-b border-ink-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            {/* Sidebar toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="w-8 h-8 rounded-lg hover:bg-ink-800 flex items-center justify-center text-ink-500 hover:text-ink-300 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div>
              <h2 className="text-sm font-semibold text-ink-100">
                {collectionInfo?.collection ? collectionInfo.collection.name || 'Transcript Chat' : 'No Transcript Loaded'}
              </h2>
              {collectionInfo?.collection && (
                <p className="text-xs text-ink-600">
                  {collectionInfo.collection.vectors_count || '?'} segments indexed
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <button
                onClick={clearChat}
                className="px-3 py-1.5 rounded-lg text-xs text-ink-500 hover:text-ink-300 hover:bg-ink-800 transition-all"
              >
                Clear chat
              </button>
            )}
          </div>
        </header>

        {/* Messages */}
        <div
          ref={chatRef}
          className="flex-1 overflow-y-auto px-5 py-6"
        >
          <div className="max-w-3xl mx-auto">
            <ChatWindow messages={messages} isTyping={isTyping} />
          </div>
        </div>

        {/* Input */}
        <div className="flex-shrink-0 px-5 pb-5 pt-3 border-t border-ink-800 bg-ink-950/80 backdrop-blur-sm">
          <div className="max-w-3xl mx-auto">
            <InputBox onSend={handleSend} disabled={isTyping} />
            <p className="text-center text-xs text-ink-700 mt-2">
              Answers are grounded in your transcript · Shift+Enter for new line
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

