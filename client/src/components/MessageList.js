import React from 'react';
import ReactMarkdown from 'react-markdown';

const MessageList = ({ messages }) => {
  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderSources = (sources) => {
    if (!sources || sources.length === 0) return null;

    return (
      <div className="sources">
        <div className="sources-title">📚 Fontes consultadas:</div>
        {sources.map((source, index) => (
          <div key={index} className="source-item">
            <div className="source-content">
              {source.content}
            </div>
            {source.metadata && (
              <div className="source-metadata">
                {source.metadata.title && (
                  <span className="source-title">
                    📄 {source.metadata.title}
                  </span>
                )}
                {source.similarity && (
                  <span className="source-similarity">
                    🎯 Relevância: {Math.round(source.similarity * 100)}%
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      {messages.map((message, index) => (
        <div key={index} className={`message ${message.type}`}>
          <div className="message-content">
            {message.type === 'user' && (
              <div className="message-text">{message.content}</div>
            )}
            
            {message.type === 'assistant' && (
              <>
                <div className="message-text">
                  <ReactMarkdown>{message.content}</ReactMarkdown>
                </div>
                {renderSources(message.sources)}
              </>
            )}
            
            {(message.type === 'error' || message.type === 'system') && (
              <div className="message-text">{message.content}</div>
            )}
          </div>
          
          <div className="message-timestamp">
            {formatTimestamp(message.timestamp)}
            {message.metadata && message.metadata.processingTime && (
              <span className="processing-time">
                ⏱️ {message.metadata.processingTime}ms
              </span>
            )}
          </div>
        </div>
      ))}
    </>
  );
};

export default MessageList;
