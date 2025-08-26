const express = require('express');
const { RAGService } = require('../services/ragService');
const { RAGLogger } = require('../utils/ragLogger');

const router = express.Router();

// Instância do serviço RAG (singleton)
let ragService = null;

// Inicializar serviço RAG
async function initializeRAGService() {
  if (!ragService) {
    ragService = new RAGService();
    await ragService.initialize();
  }
  return ragService;
}

// POST /api/rag/chat - Endpoint principal para chat RAG
router.post('/chat', async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { query, options = {} } = req.body;
    
    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Query é obrigatória e deve ser uma string não vazia' 
      });
    }

    // Inicializar serviço se necessário
    const service = await initializeRAGService();
    
    // Executar consulta RAG
    const result = await service.queryRAG(query.trim(), options);
    
    const duration = Date.now() - startTime;
    
    // Log da consulta
    RAGLogger.logQuery(query, result.sources || [], { duration });
    
    res.json({
      response: result.response,
      sources: result.sources,
      metadata: {
        processingTime: duration,
        timestamp: new Date().toISOString(),
        documentsFound: result.sources?.length || 0
      }
    });

  } catch (error) {
    const duration = Date.now() - startTime;
    RAGLogger.logError(error, { query: req.body.query, duration });
    
    res.status(500).json({ 
      error: 'Erro ao processar consulta RAG',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/rag/status - Status do serviço RAG
router.get('/status', async (req, res) => {
  try {
    const service = await initializeRAGService();
    const status = await service.getStatus();
    
    res.json({
      status: 'active',
      vectorStore: status.vectorStoreReady,
      documentsCount: status.documentsCount,
      lastUpdate: status.lastUpdate
    });
  } catch (error) {
    RAGLogger.logError(error, { endpoint: '/status' });
    res.status(500).json({ 
      status: 'error',
      error: 'Erro ao verificar status do serviço RAG'
    });
  }
});

// POST /api/rag/reload - Recarregar documentos
router.post('/reload', async (req, res) => {
  try {
    const service = await initializeRAGService();
    await service.reloadDocuments();
    
    RAGLogger.logQuery('reload_documents', [], { duration: 0 });
    
    res.json({ 
      message: 'Documentos recarregados com sucesso',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    RAGLogger.logError(error, { endpoint: '/reload' });
    res.status(500).json({ 
      error: 'Erro ao recarregar documentos'
    });
  }
});

module.exports = router;
