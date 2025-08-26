const { OpenAIEmbeddings, ChatOpenAI } = require('@langchain/openai');
const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
const { createRetrievalChain } = require('langchain/chains/retrieval');
const { createStuffDocumentsChain } = require('langchain/chains/combine_documents');
const { ChatPromptTemplate } = require('@langchain/core/prompts');
const { SupabaseVectorService } = require('./vectorService');
const { RAGCacheService } = require('./cacheService');
const { DocumentService } = require('./documentService');
const { RAGLogger } = require('../utils/ragLogger');

class RAGService {
  constructor() {
    this.embeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: "text-embedding-3-small"
    });
    
    this.llm = new ChatOpenAI({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: "gpt-4",
      temperature: 0.7,
      maxTokens: 1000
    });
    
    this.vectorService = new SupabaseVectorService();
    this.cacheService = new RAGCacheService();
    this.documentService = new DocumentService();
    
    this.isInitialized = false;
    this.lastUpdate = null;
  }

  async initialize() {
    try {
      if (this.isInitialized) return;
      
      // Verificar se há documentos na base vetorial
      const status = await this.vectorService.getDocumentsCount();
      
      if (status.count === 0) {
        console.log('📚 Nenhum documento encontrado. Carregando documentos padrão...');
        await this.loadDefaultDocuments();
      }
      
      this.isInitialized = true;
      this.lastUpdate = new Date().toISOString();
      
      console.log('✅ RAG Service inicializado com sucesso');
      console.log(`📊 Total de documentos: ${status.count}`);
      
    } catch (error) {
      console.error('❌ Erro ao inicializar RAG Service:', error);
      throw error;
    }
  }

  async queryRAG(question, options = {}) {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      const {
        maxDocuments = parseInt(process.env.MAX_DOCUMENTS_PER_QUERY) || 5,
        useCache = process.env.ENABLE_CACHE === 'true',
        temperature = 0.7
      } = options;

      // Verificar cache se habilitado
      if (useCache) {
        const cachedResponse = await this.cacheService.getCachedResponse(question);
        if (cachedResponse) {
          RAGLogger.logQuery(question, cachedResponse.sources, { 
            duration: 0, 
            fromCache: true 
          });
          return cachedResponse;
        }
      }

      // Buscar documentos similares
      const relevantDocs = await this.vectorService.searchSimilar(
        question, 
        maxDocuments
      );

      if (relevantDocs.length === 0) {
        const response = {
          response: "Desculpe, não encontrei informações relevantes na base de conhecimento para responder sua pergunta. Você poderia reformular ou ser mais específico?",
          sources: []
        };
        
        return response;
      }

      // Criar prompt do sistema
      const systemPrompt = `Você é um assistente especializado e útil. 
Use APENAS as informações do contexto fornecido para responder às perguntas.
Se a informação não estiver no contexto, diga que não tem informações suficientes.
Seja preciso, claro e conciso em suas respostas.
Sempre cite as fontes quando possível.

CONTEXTO:
{context}

PERGUNTA: {input}

RESPOSTA:`;

      const prompt = ChatPromptTemplate.fromTemplate(systemPrompt);

      // Preparar documentos para o contexto
      const contextDocs = relevantDocs.map(doc => ({
        pageContent: doc.content,
        metadata: doc.metadata || {}
      }));

      // Criar chains
      const combineDocsChain = await createStuffDocumentsChain({
        llm: this.llm,
        prompt
      });

      // Simular retriever com documentos encontrados
      const mockRetriever = {
        invoke: async () => contextDocs
      };

      const retrievalChain = await createRetrievalChain({
        retriever: mockRetriever,
        combineDocsChain
      });

      // Executar query
      const result = await retrievalChain.invoke({ input: question });

      const response = {
        response: result.answer,
        sources: relevantDocs.map(doc => ({
          content: doc.content.substring(0, 200) + '...',
          similarity: doc.similarity,
          metadata: doc.metadata || {}
        }))
      };

      // Cachear resposta se habilitado
      if (useCache) {
        await this.cacheService.cacheResponse(question, response);
      }

      return response;

    } catch (error) {
      RAGLogger.logError(error, { query: question });
      throw new Error(`Erro no processamento RAG: ${error.message}`);
    }
  }

  async loadDefaultDocuments() {
    try {
      const defaultDocs = [
        {
          content: `
          RAG (Retrieval-Augmented Generation) é uma técnica avançada que combina busca de informações com geração de texto. 
          
          Como funciona:
          1. Quando você faz uma pergunta, o sistema busca documentos relevantes na base de conhecimento
          2. Os documentos encontrados são usados como contexto para o modelo de linguagem
          3. O modelo gera uma resposta baseada apenas no contexto fornecido
          
          Vantagens do RAG:
          - Respostas mais precisas e atualizadas
          - Reduz alucinações do modelo
          - Permite uso de conhecimento específico
          - Transparência nas fontes utilizadas
          `,
          metadata: {
            title: 'Introdução ao RAG',
            category: 'conceitos',
            source: 'default'
          }
        },
        {
          content: `
          Esta aplicação RAG foi construída com:
          
          Frontend:
          - React 18 com hooks modernos
          - Interface de chat responsiva
          - Sistema de upload de documentos
          
          Backend:
          - Node.js com Express
          - LangChain para processamento de embeddings
          - Supabase como banco de dados vetorial
          - Redis para cache (opcional)
          
          Funcionalidades:
          - Upload de documentos PDF e TXT
          - Busca semântica inteligente
          - Cache de respostas frequentes
          - Monitoramento de performance
          `,
          metadata: {
            title: 'Arquitetura da Aplicação',
            category: 'técnico',
            source: 'default'
          }
        },
        {
          content: `
          Como usar esta aplicação:
          
          1. Faça perguntas no chat - o sistema buscará informações relevantes
          2. Faça upload de seus próprios documentos na seção de documentos
          3. Use comandos especiais:
             - "status" - mostra status do sistema
             - "ajuda" - mostra este guia
          
          Dicas para melhores resultados:
          - Seja específico em suas perguntas
          - Use termos técnicos quando apropriado
          - Reformule se não obtiver o resultado esperado
          
          Formatos suportados: PDF, TXT, MD
          Tamanho máximo por arquivo: 10MB
          `,
          metadata: {
            title: 'Guia de Uso',
            category: 'tutorial',
            source: 'default'
          }
        }
      ];

      for (const doc of defaultDocs) {
        await this.documentService.processText(doc.content, doc.metadata);
      }

      console.log('✅ Documentos padrão carregados com sucesso');
      
    } catch (error) {
      console.error('❌ Erro ao carregar documentos padrão:', error);
      throw error;
    }
  }

  async reloadDocuments() {
    try {
      // Limpar cache
      if (this.cacheService) {
        await this.cacheService.clearCache();
      }
      
      // Recarregar documentos
      this.isInitialized = false;
      await this.initialize();
      
      console.log('✅ Documentos recarregados com sucesso');
      
    } catch (error) {
      console.error('❌ Erro ao recarregar documentos:', error);
      throw error;
    }
  }

  async getStatus() {
    try {
      const documentsStatus = await this.vectorService.getDocumentsCount();
      
      return {
        vectorStoreReady: this.isInitialized,
        documentsCount: documentsStatus.count,
        lastUpdate: this.lastUpdate,
        cacheEnabled: process.env.ENABLE_CACHE === 'true',
        embeddingModel: 'text-embedding-3-small',
        llmModel: 'gpt-4'
      };
    } catch (error) {
      throw new Error(`Erro ao obter status: ${error.message}`);
    }
  }
}

module.exports = { RAGService };
