import React, { useRef, useEffect } from 'react';
import ChatMessage from './ChatMessage';
import { Bot } from 'lucide-react';

const ChatWindow = ({ messages, isLoading }) => {
  const bottomRef = useRef(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  return (
    <div className="chat-window">
      {messages.length === 0 ? (
        <div className="empty-state">
          <Bot size={48} color="var(--brand-primary)" style={{ marginBottom: '1rem' }} />
          <h2>How can I help you today?</h2>
          <p>I'm your local AI agent running on Ollama.</p>
        </div>
      ) : (
        messages.map((msg, index) => (
          <ChatMessage key={index} message={msg} />
        ))
      )}
      
      {isLoading && (
        <div className="message-container ai">
          <div className="message-content-wrapper">
            <div className="avatar ai">
              <Bot size={18} />
            </div>
            <div className="message-body">
              <div className="loading-indicator">
                <div className="loading-dot"></div>
                <div className="loading-dot"></div>
                <div className="loading-dot"></div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div ref={bottomRef} style={{ height: 1, shrink: 0 }} />
    </div>
  );
};

export default ChatWindow;
