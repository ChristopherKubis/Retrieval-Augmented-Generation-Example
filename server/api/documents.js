const express = require('express');
const multer = require('multer');
const { DocumentService } = require('../services/documentService');
const { RAGLogger } = require('../utils/ragLogger');

const router = express.Router();

// Configurar multer para upload de arquivos
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['text/plain', 'application/pdf', 'text/markdown'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de arquivo não suportado'), false);
    }
  }
});

const documentService = new DocumentService();

// POST /api/documents/upload - Upload de documentos
router.post('/upload', upload.array('documents', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ 
        error: 'Nenhum arquivo foi enviado' 
      });
    }

    const results = [];
    
    for (const file of req.files) {
      try {
        const result = await documentService.processDocument(file);
        results.push({
          filename: file.originalname,
          status: 'success',
          documentsCreated: result.documentsCount,
          id: result.id
        });
        
        RAGLogger.logQuery(`document_upload:${file.originalname}`, [], { 
          duration: 0,
          size: file.size 
        });
      } catch (error) {
        results.push({
          filename: file.originalname,
          status: 'error',
          error: error.message
        });
        
        RAGLogger.logError(error, { 
          filename: file.originalname,
          size: file.size 
        });
      }
    }

    const successCount = results.filter(r => r.status === 'success').length;
    const errorCount = results.filter(r => r.status === 'error').length;

    res.json({
      message: `${successCount} arquivo(s) processado(s) com sucesso, ${errorCount} erro(s)`,
      results,
      summary: {
        total: req.files.length,
        success: successCount,
        errors: errorCount
      }
    });

  } catch (error) {
    RAGLogger.logError(error, { endpoint: '/upload' });
    res.status(500).json({ 
      error: 'Erro ao processar upload de documentos',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/documents - Listar documentos
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const documents = await documentService.listDocuments(parseInt(page), parseInt(limit));
    
    res.json(documents);
  } catch (error) {
    RAGLogger.logError(error, { endpoint: '/documents' });
    res.status(500).json({ 
      error: 'Erro ao listar documentos'
    });
  }
});

// DELETE /api/documents/:id - Deletar documento
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ 
        error: 'ID do documento inválido' 
      });
    }

    await documentService.deleteDocument(parseInt(id));
    
    RAGLogger.logQuery(`document_delete:${id}`, [], { duration: 0 });
    
    res.json({ 
      message: 'Documento deletado com sucesso',
      id: parseInt(id)
    });
  } catch (error) {
    RAGLogger.logError(error, { 
      endpoint: '/documents/delete',
      documentId: req.params.id 
    });
    res.status(500).json({ 
      error: 'Erro ao deletar documento'
    });
  }
});

// POST /api/documents/text - Adicionar texto diretamente
router.post('/text', async (req, res) => {
  try {
    const { content, title, metadata = {} } = req.body;
    
    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Conteúdo é obrigatório' 
      });
    }

    const result = await documentService.processText(content, {
      title: title || 'Texto sem título',
      ...metadata,
      source: 'direct_input',
      timestamp: new Date().toISOString()
    });

    RAGLogger.logQuery('text_input', [], { 
      duration: 0,
      textLength: content.length 
    });

    res.json({
      message: 'Texto processado com sucesso',
      documentsCreated: result.documentsCount,
      id: result.id
    });

  } catch (error) {
    RAGLogger.logError(error, { endpoint: '/text' });
    res.status(500).json({ 
      error: 'Erro ao processar texto'
    });
  }
});

module.exports = router;
