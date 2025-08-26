const pdf = require('pdf-parse');
const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
const { SupabaseVectorService } = require('./vectorService');
const { SmartTextSplitter } = require('../utils/textSplitter');

class DocumentService {
  constructor() {
    this.vectorService = new SupabaseVectorService();
    this.textSplitter = new SmartTextSplitter({
      chunkSize: parseInt(process.env.CHUNK_SIZE) || 1500,
      chunkOverlap: parseInt(process.env.CHUNK_OVERLAP) || 100
    });
  }

  async processDocument(file) {
    try {
      let content = '';
      let metadata = {
        filename: file.originalname,
        size: file.size,
        type: file.mimetype,
        uploadedAt: new Date().toISOString()
      };

      // Extrair conteúdo baseado no tipo do arquivo
      switch (file.mimetype) {
        case 'application/pdf':
          content = await this.extractPDFContent(file.buffer);
          break;
        case 'text/plain':
        case 'text/markdown':
          content = file.buffer.toString('utf8');
          break;
        default:
          throw new Error(`Tipo de arquivo não suportado: ${file.mimetype}`);
      }

      if (!content || content.trim().length === 0) {
        throw new Error('Arquivo vazio ou não foi possível extrair conteúdo');
      }

      // Processar o texto extraído
      return await this.processText(content, metadata);

    } catch (error) {
      throw new Error(`Erro ao processar documento: ${error.message}`);
    }
  }

  async extractPDFContent(buffer) {
    try {
      const data = await pdf(buffer);
      return data.text;
    } catch (error) {
      throw new Error(`Erro ao extrair conteúdo do PDF: ${error.message}`);
    }
  }

  async processText(text, metadata = {}) {
    try {
      // Limpar e normalizar o texto
      const cleanedText = this.cleanText(text);
      
      if (cleanedText.length < 50) {
        throw new Error('Texto muito curto para processamento (mínimo 50 caracteres)');
      }

      // Dividir texto em chunks
      const chunks = this.textSplitter.splitText(cleanedText);
      
      if (chunks.length === 0) {
        throw new Error('Não foi possível dividir o texto em chunks');
      }

      // Armazenar cada chunk como um documento separado
      const storedDocuments = [];
      
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const chunkMetadata = {
          ...metadata,
          chunkIndex: i,
          totalChunks: chunks.length,
          chunkSize: chunk.length,
          parentDocument: metadata.filename || metadata.title || 'unknown'
        };

        const stored = await this.vectorService.storeDocument(chunk, chunkMetadata);
        storedDocuments.push(stored);
      }

      console.log(`✅ Documento processado: ${chunks.length} chunks criados`);

      return {
        id: storedDocuments[0]?.id,
        documentsCount: storedDocuments.length,
        chunks: chunks.length,
        totalCharacters: cleanedText.length,
        metadata
      };

    } catch (error) {
      throw new Error(`Erro ao processar texto: ${error.message}`);
    }
  }

  cleanText(text) {
    return text
      // Remover caracteres de controle
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
      // Normalizar quebras de linha
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      // Remover múltiplas quebras de linha
      .replace(/\n{3,}/g, '\n\n')
      // Remover espaços extras
      .replace(/[ \t]+/g, ' ')
      // Trim
      .trim();
  }

  async listDocuments(page = 1, limit = 20) {
    try {
      return await this.vectorService.listDocuments(page, limit);
    } catch (error) {
      throw new Error(`Erro ao listar documentos: ${error.message}`);
    }
  }

  async deleteDocument(id) {
    try {
      return await this.vectorService.deleteDocument(id);
    } catch (error) {
      throw new Error(`Erro ao deletar documento: ${error.message}`);
    }
  }

  async updateDocument(id, content, metadata = {}) {
    try {
      const cleanedText = this.cleanText(content);
      
      if (cleanedText.length < 50) {
        throw new Error('Texto muito curto para atualização (mínimo 50 caracteres)');
      }

      const updatedMetadata = {
        ...metadata,
        updatedAt: new Date().toISOString(),
        size: cleanedText.length
      };

      return await this.vectorService.updateDocument(id, cleanedText, updatedMetadata);
    } catch (error) {
      throw new Error(`Erro ao atualizar documento: ${error.message}`);
    }
  }

  async getDocumentStats() {
    try {
      const { count } = await this.vectorService.getDocumentsCount();
      
      return {
        totalDocuments: count,
        chunkSizeConfig: parseInt(process.env.CHUNK_SIZE) || 1500,
        chunkOverlapConfig: parseInt(process.env.CHUNK_OVERLAP) || 100,
        supportedFormats: ['PDF', 'TXT', 'MD'],
        maxFileSize: '10MB'
      };
    } catch (error) {
      throw new Error(`Erro ao obter estatísticas: ${error.message}`);
    }
  }

  validateFile(file) {
    const allowedTypes = ['text/plain', 'application/pdf', 'text/markdown'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!allowedTypes.includes(file.mimetype)) {
      throw new Error(`Tipo de arquivo não suportado: ${file.mimetype}`);
    }

    if (file.size > maxSize) {
      throw new Error(`Arquivo muito grande. Máximo: 10MB`);
    }

    if (file.size === 0) {
      throw new Error('Arquivo vazio');
    }

    return true;
  }
}

module.exports = { DocumentService };
