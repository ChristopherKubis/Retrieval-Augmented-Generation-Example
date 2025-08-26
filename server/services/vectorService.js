const { createClient } = require('@supabase/supabase-js');
const { OpenAIEmbeddings } = require('@langchain/openai');

class SupabaseVectorService {
  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY
    );
    
    this.embeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: "text-embedding-3-small"
    });
  }

  async storeDocument(text, metadata = {}) {
    try {
      // Gerar embedding do texto
      const embedding = await this.embeddings.embedQuery(text);
      
      // Armazenar no Supabase
      const { data, error } = await this.supabase
        .from('documents')
        .insert({
          content: text,
          embedding: embedding,
          metadata: metadata,
          created_at: new Date().toISOString()
        })
        .select();

      if (error) {
        throw new Error(`Erro ao armazenar documento: ${error.message}`);
      }

      return data[0];
    } catch (error) {
      throw new Error(`Erro no SupabaseVectorService.storeDocument: ${error.message}`);
    }
  }

  async searchSimilar(query, limit = 5) {
    try {
      // Gerar embedding da consulta
      const queryEmbedding = await this.embeddings.embedQuery(query);
      
      // Busca por similaridade usando a função PostgreSQL
      const { data, error } = await this.supabase.rpc('match_documents', {
        query_embedding: queryEmbedding,
        similarity_threshold: parseFloat(process.env.SIMILARITY_THRESHOLD) || 0.7,
        match_count: limit
      });

      if (error) {
        throw new Error(`Erro na busca por similaridade: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      throw new Error(`Erro no SupabaseVectorService.searchSimilar: ${error.message}`);
    }
  }

  async deleteDocument(id) {
    try {
      const { error } = await this.supabase
        .from('documents')
        .delete()
        .eq('id', id);

      if (error) {
        throw new Error(`Erro ao deletar documento: ${error.message}`);
      }

      return true;
    } catch (error) {
      throw new Error(`Erro no SupabaseVectorService.deleteDocument: ${error.message}`);
    }
  }

  async listDocuments(page = 1, limit = 20) {
    try {
      const offset = (page - 1) * limit;
      
      const { data, error, count } = await this.supabase
        .from('documents')
        .select('id, metadata, created_at, content', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        throw new Error(`Erro ao listar documentos: ${error.message}`);
      }

      return {
        documents: data.map(doc => ({
          id: doc.id,
          title: doc.metadata?.title || 'Sem título',
          category: doc.metadata?.category || 'geral',
          source: doc.metadata?.source || 'upload',
          preview: doc.content ? doc.content.substring(0, 150) + '...' : '',
          createdAt: doc.created_at
        })),
        pagination: {
          page,
          limit,
          total: count,
          pages: Math.ceil(count / limit)
        }
      };
    } catch (error) {
      throw new Error(`Erro no SupabaseVectorService.listDocuments: ${error.message}`);
    }
  }

  async getDocumentsCount() {
    try {
      const { count, error } = await this.supabase
        .from('documents')
        .select('*', { count: 'exact', head: true });

      if (error) {
        throw new Error(`Erro ao contar documentos: ${error.message}`);
      }

      return { count: count || 0 };
    } catch (error) {
      throw new Error(`Erro no SupabaseVectorService.getDocumentsCount: ${error.message}`);
    }
  }

  async updateDocument(id, text, metadata = {}) {
    try {
      // Gerar novo embedding
      const embedding = await this.embeddings.embedQuery(text);
      
      const { data, error } = await this.supabase
        .from('documents')
        .update({
          content: text,
          embedding: embedding,
          metadata: metadata,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select();

      if (error) {
        throw new Error(`Erro ao atualizar documento: ${error.message}`);
      }

      return data[0];
    } catch (error) {
      throw new Error(`Erro no SupabaseVectorService.updateDocument: ${error.message}`);
    }
  }

  async clearAllDocuments() {
    try {
      const { error } = await this.supabase
        .from('documents')
        .delete()
        .neq('id', 0); // Remove todos os documentos

      if (error) {
        throw new Error(`Erro ao limpar documentos: ${error.message}`);
      }

      return true;
    } catch (error) {
      throw new Error(`Erro no SupabaseVectorService.clearAllDocuments: ${error.message}`);
    }
  }
}

module.exports = { SupabaseVectorService };
