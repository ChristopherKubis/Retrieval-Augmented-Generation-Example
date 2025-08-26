import React, { useState, useEffect } from 'react';
import { ragService } from '../services/api';

const StatusPage = () => {
  const [status, setStatus] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStatus();
    const interval = setInterval(loadStatus, 30000); // Atualizar a cada 30 segundos
    return () => clearInterval(interval);
  }, []);

  const loadStatus = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [statusResponse, healthResponse] = await Promise.all([
        ragService.getStatus(),
        ragService.getHealth()
      ]);
      
      setStatus(statusResponse);
      setHealth(healthResponse);
    } catch (error) {
      console.error('Erro ao carregar status:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReload = async () => {
    try {
      setLoading(true);
      await ragService.reloadDocuments();
      await loadStatus();
      alert('✅ Documentos recarregados com sucesso!');
    } catch (error) {
      console.error('Erro ao recarregar:', error);
      alert('❌ Erro ao recarregar documentos: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatUptime = (seconds) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusIndicator = (isActive) => {
    return (
      <span className={`status-indicator ${isActive ? 'active' : 'inactive'}`}></span>
    );
  };

  if (loading && !status) {
    return (
      <div className="status-container">
        <div className="loading">
          <div className="spinner"></div>
          <span>Carregando informações do sistema...</span>
        </div>
      </div>
    );
  }

  if (error && !status) {
    return (
      <div className="status-container">
        <div className="error-state">
          <h2>❌ Erro ao carregar status</h2>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={loadStatus}>
            🔄 Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="status-container">
      <div className="status-header">
        <h2>📊 Status do Sistema RAG</h2>
        <div className="header-actions">
          <button 
            className="btn btn-secondary" 
            onClick={loadStatus}
            disabled={loading}
          >
            🔄 Atualizar
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleReload}
            disabled={loading}
          >
            ♻️ Recarregar Documentos
          </button>
        </div>
      </div>

      <div className="status-grid">
        {/* Status do Servidor */}
        {health && (
          <div className="status-card">
            <h3>🖥️ Servidor</h3>
            <div className="status-item">
              <span className="status-label">Status:</span>
              <span className="status-value">
                {getStatusIndicator(health.status === 'OK')}
                {health.status}
              </span>
            </div>
            <div className="status-item">
              <span className="status-label">Uptime:</span>
              <span className="status-value">{formatUptime(health.uptime)}</span>
            </div>
            <div className="status-item">
              <span className="status-label">Ambiente:</span>
              <span className="status-value">{health.environment}</span>
            </div>
            <div className="status-item">
              <span className="status-label">Versão:</span>
              <span className="status-value">{health.version}</span>
            </div>
            <div className="status-item">
              <span className="status-label">Memória Usada:</span>
              <span className="status-value">{health.memory.used} MB</span>
            </div>
            <div className="status-item">
              <span className="status-label">Memória Total:</span>
              <span className="status-value">{health.memory.total} MB</span>
            </div>
          </div>
        )}

        {/* Status do RAG */}
        {status && (
          <div className="status-card">
            <h3>🤖 Sistema RAG</h3>
            <div className="status-item">
              <span className="status-label">Vector Store:</span>
              <span className="status-value">
                {getStatusIndicator(status.vectorStoreReady)}
                {status.vectorStoreReady ? 'Ativo' : 'Inativo'}
              </span>
            </div>
            <div className="status-item">
              <span className="status-label">Documentos:</span>
              <span className="status-value">{status.documentsCount}</span>
            </div>
            <div className="status-item">
              <span className="status-label">Última Atualização:</span>
              <span className="status-value">
                {status.lastUpdate ? new Date(status.lastUpdate).toLocaleString('pt-BR') : 'N/A'}
              </span>
            </div>
            <div className="status-item">
              <span className="status-label">Cache:</span>
              <span className="status-value">
                {getStatusIndicator(status.cacheEnabled)}
                {status.cacheEnabled ? 'Habilitado' : 'Desabilitado'}
              </span>
            </div>
            <div className="status-item">
              <span className="status-label">Modelo de Embedding:</span>
              <span className="status-value">{status.embeddingModel}</span>
            </div>
            <div className="status-item">
              <span className="status-label">Modelo LLM:</span>
              <span className="status-value">{status.llmModel}</span>
            </div>
          </div>
        )}

        {/* Status dos Serviços */}
        {health?.services && (
          <div className="status-card">
            <h3>🔌 Serviços Externos</h3>
            <div className="status-item">
              <span className="status-label">OpenAI:</span>
              <span className="status-value">
                {getStatusIndicator(health.services.openai)}
                {health.services.openai ? 'Configurado' : 'Não Configurado'}
              </span>
            </div>
            <div className="status-item">
              <span className="status-label">Supabase:</span>
              <span className="status-value">
                {getStatusIndicator(health.services.supabase)}
                {health.services.supabase ? 'Conectado' : 'Desconectado'}
              </span>
            </div>
            <div className="status-item">
              <span className="status-label">Redis:</span>
              <span className="status-value">
                {getStatusIndicator(health.services.redis)}
                {health.services.redis ? 'Conectado' : 'Desconectado'}
              </span>
            </div>
          </div>
        )}

        {/* Informações do Sistema */}
        <div className="status-card">
          <h3>📋 Informações</h3>
          <div className="status-item">
            <span className="status-label">Chunk Size:</span>
            <span className="status-value">1500 caracteres</span>
          </div>
          <div className="status-item">
            <span className="status-label">Chunk Overlap:</span>
            <span className="status-value">100 caracteres</span>
          </div>
          <div className="status-item">
            <span className="status-label">Similarity Threshold:</span>
            <span className="status-value">0.7</span>
          </div>
          <div className="status-item">
            <span className="status-label">Max Documents/Query:</span>
            <span className="status-value">5</span>
          </div>
          <div className="status-item">
            <span className="status-label">Formatos Suportados:</span>
            <span className="status-value">PDF, TXT, MD</span>
          </div>
          <div className="status-item">
            <span className="status-label">Tamanho Máx. Arquivo:</span>
            <span className="status-value">10 MB</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="status-error mt-3">
          <div className="alert alert-warning">
            ⚠️ <strong>Aviso:</strong> {error}
          </div>
        </div>
      )}

      <div className="status-footer mt-4 text-center text-muted">
        <p>
          📊 Última atualização: {new Date().toLocaleTimeString('pt-BR')}
          <br />
          🔄 Atualização automática a cada 30 segundos
        </p>
      </div>
    </div>
  );
};

export default StatusPage;
