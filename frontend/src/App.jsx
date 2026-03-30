import React, { useState, useEffect, useCallback } from 'react';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import ErrorBoundary from './components/ErrorBoundary';
import ModelSelector from './components/ModelSelector';
import { checkServerStatus, sendMessageToApi, fetchModels } from './utils/api';
import { Plus, Menu, X, TerminalSquare, MessageSquare, Trash2 } from 'lucide-react';
import './App.css';

const STORAGE_KEY = 'ollama_chat_sessions';

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function createNewSession() {
  return {
    id: generateId(),
    title: 'New Chat',
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

function loadSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const sessions = JSON.parse(raw);
      if (Array.isArray(sessions) && sessions.length > 0) return sessions;
    }
  } catch {
    // corrupted storage — reset
  }
  return null;
}

function saveSessions(sessions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    console.warn('Could not save sessions to localStorage');
  }
}

function deriveTitle(firstUserMessage) {
  const text = firstUserMessage?.trim() || 'New Chat';
  return text.length > 40 ? text.slice(0, 40) + '…' : text;
}

function App() {
  const [sessions, setSessions] = useState(() => {
    const saved = loadSessions();
    if (saved) return saved;
    const fresh = createNewSession();
    return [fresh];
  });

  const [activeSessionId, setActiveSessionId] = useState(() => {
    const saved = loadSessions();
    return saved ? saved[0].id : sessions[0]?.id;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState('checking');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [availableModels, setAvailableModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState('llama3.2:3b');
  const [modelsLoading, setModelsLoading] = useState(false);

  // Persist to localStorage whenever sessions change
  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  // Check server status + load models on mount
  useEffect(() => {
    checkStatus();
    loadModels();
  }, []);

  const loadModels = async () => {
    setModelsLoading(true);
    try {
      const data = await fetchModels();
      if (data.models && data.models.length > 0) {
        setAvailableModels(data.models);
        // Only set default if current selection isn't in the list
        const names = data.models.map((m) => m.name);
        setSelectedModel((prev) => (names.includes(prev) ? prev : data.models[0].name));
      }
    } catch {
      // Keep default model if fetch fails
    } finally {
      setModelsLoading(false);
    }
  };

  const checkStatus = async () => {
    try {
      await checkServerStatus();
      setServerStatus('online');
    } catch {
      setServerStatus('offline');
    }
  };

  // Get active session
  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const messages = activeSession?.messages || [];

  const updateSession = useCallback((sessionId, updater) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...updater(s), updatedAt: Date.now() } : s))
    );
  }, []);

  const handleSendMessage = async (content) => {
    if (!content.trim()) return;

    const sessionId = activeSession.id;
    const newUserMessage = { role: 'user', content };

    // Build updated messages list
    const currentMessages = activeSession.messages;
    const updatedMessages = [...currentMessages, newUserMessage];

    // Update title from first user message
    const isFirstMessage = currentMessages.length === 0;
    const newTitle = isFirstMessage ? deriveTitle(content) : activeSession.title;

    // Optimistically update UI
    updateSession(sessionId, (s) => ({
      ...s,
      title: newTitle,
      messages: updatedMessages,
    }));
    setIsLoading(true);

    try {
      const response = await sendMessageToApi(updatedMessages, selectedModel);

      let aiMessage = null;
      if (response && response.message && typeof response.message.content === 'string') {
        aiMessage = response.message;
      } else if (response && typeof response.content === 'string') {
        aiMessage = { role: 'assistant', content: response.content };
      } else {
        throw new Error('Received an invalid or empty response from the server.');
      }

      updateSession(sessionId, (s) => ({
        ...s,
        messages: [...s.messages, aiMessage],
      }));
    } catch (error) {
      console.error(error);
      const errorMsg = error.message || 'An unexpected error occurred.';
      const errorMessage = {
        role: 'assistant',
        content: `❌ **Error**: ${errorMsg}\n\nPlease ensure:\n1. Ollama is running — run \`ollama serve\`\n2. Model is downloaded — run \`ollama pull llama3.2:3b\`\n3. Backend server is running on port 5001`,
      };
      updateSession(sessionId, (s) => ({
        ...s,
        messages: [...s.messages, errorMessage],
      }));
    } finally {
      setIsLoading(false);
      checkStatus();
    }
  };

  const handleNewChat = () => {
    const newSession = createNewSession();
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    if (window.innerWidth <= 768) setSidebarOpen(false);
  };

  const handleSelectSession = (id) => {
    setActiveSessionId(id);
    if (window.innerWidth <= 768) setSidebarOpen(false);
  };

  const handleDeleteSession = (e, id) => {
    e.stopPropagation();
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (remaining.length === 0) {
        const fresh = createNewSession();
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      if (activeSessionId === id) {
        setActiveSessionId(remaining[0].id);
      }
      return remaining;
    });
  };

  const formatDate = (ts) => {
    const d = new Date(ts);
    const now = new Date();
    const diffDays = Math.floor((now - d) / 86400000);
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return d.toLocaleDateString();
  };

  // Group sessions by date label
  const grouped = sessions.reduce((acc, s) => {
    const label = formatDate(s.updatedAt);
    if (!acc[label]) acc[label] = [];
    acc[label].push(s);
    return acc;
  }, {});

  return (
    <ErrorBoundary>
      <div className="app-container">
        {/* Sidebar overlay for mobile */}
        {sidebarOpen && (
          <div
            className="sidebar-overlay"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header">
            <button className="new-chat-btn" onClick={handleNewChat}>
              <Plus size={16} />
              New Chat
            </button>
          </div>

          <div className="sidebar-content">
            {Object.keys(grouped).length === 0 ? (
              <div style={{ padding: '0.5rem', opacity: 0.5, fontSize: '0.8rem' }}>No chats yet.</div>
            ) : (
              Object.entries(grouped).map(([label, group]) => (
                <div key={label} className="session-group">
                  <div className="session-group-label">{label}</div>
                  {group.map((session) => (
                    <button
                      key={session.id}
                      className={`session-item ${session.id === activeSessionId ? 'active' : ''}`}
                      onClick={() => handleSelectSession(session.id)}
                      title={session.title}
                    >
                      <MessageSquare size={13} style={{ flexShrink: 0, opacity: 0.6 }} />
                      <span className="session-title">{session.title}</span>
                      <button
                        className="delete-session-btn"
                        onClick={(e) => handleDeleteSession(e, session.id)}
                        title="Delete chat"
                      >
                        <Trash2 size={12} />
                      </button>
                    </button>
                  ))}
                </div>
              ))
            )}
          </div>

          <div className="sidebar-footer">
            <ModelSelector
              models={availableModels}
              selectedModel={selectedModel}
              onSelectModel={setSelectedModel}
              onRefresh={loadModels}
              isRefreshing={modelsLoading}
            />
            <div style={{ marginTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <div className="status-indicator" title={serverStatus === 'online' ? 'Connected to local Ollama instance' : 'Backend or Ollama offline'}>
                <div className={`status-dot ${serverStatus}`} />
                {serverStatus === 'online' ? 'Ollama Online' :
                 serverStatus === 'checking' ? 'Checking...' : 'Offline'}
              </div>
              <div className="status-indicator">
                <TerminalSquare size={12} color="var(--text-secondary)" />
                <span>Local Instance</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Chat Area */}
        <main className="main-content">
          <header className="header">
            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className="header-title">
              {activeSession?.title || 'Ollama Local Agent'}
            </div>
          </header>

          <ChatWindow messages={messages} isLoading={isLoading} />

          <ChatInput
            onSendMessage={handleSendMessage}
            disabled={isLoading || serverStatus !== 'online'}
          />
        </main>
      </div>
    </ErrorBoundary>
  );
}

export default App;
