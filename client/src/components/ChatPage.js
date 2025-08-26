import React, { useState, useRef, useEffect } from 'react';
import MessageList from './MessageList';
import { useRAGChat } from '../hooks/useRAGChat';

const ChatPage = () => {
  const [query, setQuery] = useState('');
  const { messages, sendMessage, isLoading, error } = useRAGChat();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      await sendMessage(query.trim());
      setQuery('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleQuickQuestion = (question) => {
    setQuery(question);
  };

  const quickQuestions = [
    "O que é RAG?",
    "Como esta aplicação funciona?",
    "Quais formatos de arquivo são suportados?",
    "Como fazer upload de documentos?",
    "status"
  ];

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>💬 Chat RAG - Retrieval-Augmented Generation</h2>
        <p className="text-muted">
          Faça perguntas e obtenha respostas baseadas na base de conhecimento
        </p>
      </div>

      <div className="messages-container">
        {messages.length === 0 && (
          <div className="welcome-section">
            <div className="message system">
              👋 Olá! Eu sou seu assistente RAG. Posso responder perguntas baseadas nos documentos da base de conhecimento.
            </div>
            
            <div className="quick-questions mt-3">
              <h4>💡 Perguntas rápidas:</h4>
              <div className="quick-questions-grid">
                {quickQuestions.map((question, index) => (
                  <button
                    key={index}
                    className="quick-question-btn"
                    onClick={() => handleQuickQuestion(question)}
                    disabled={isLoading}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <MessageList messages={messages} />
        
        {isLoading && (
          <div className="message assistant">
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
            Processando sua pergunta...
          </div>
        )}
        
        {error && (
          <div className="message error">
            ❌ {error}
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-container">
        <form onSubmit={handleSubmit} className="chat-input-form">
          <textarea
            className="chat-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Digite sua pergunta aqui... (Enter para enviar, Shift+Enter para nova linha)"
            disabled={isLoading}
            rows="1"
          />
          <button 
            type="submit" 
            className="send-button"
            disabled={isLoading || !query.trim()}
          >
            {isLoading ? '⏳' : '📤'}
          </button>
        </form>
        
        <div className="input-help text-muted text-center mt-1">
          💡 Dica: Seja específico em suas perguntas para obter melhores resultados
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
