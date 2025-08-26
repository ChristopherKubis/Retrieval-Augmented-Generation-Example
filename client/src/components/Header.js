import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Header = () => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <header className="header">
      <div className="header-content">
        <Link to="/" className="logo">
          🤖 RAG Chat
        </Link>
        <nav className="nav">
          <Link to="/chat" className={`nav-link ${isActive('/') || isActive('/chat')}`}>
            💬 Chat
          </Link>
          <Link to="/documents" className={`nav-link ${isActive('/documents')}`}>
            📄 Documentos
          </Link>
          <Link to="/status" className={`nav-link ${isActive('/status')}`}>
            📊 Status
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
