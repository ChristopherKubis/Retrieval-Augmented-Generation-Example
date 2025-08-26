-- Configuração do Banco de Dados Supabase para RAG
-- Execute estes comandos no SQL Editor do seu projeto Supabase

-- 1. Habilitar a extensão vector (se não estiver habilitada)
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Criar tabela para documentos com embeddings
CREATE TABLE IF NOT EXISTS documents (
  id BIGSERIAL PRIMARY KEY,
  content TEXT NOT NULL,
  embedding VECTOR(1536) NOT NULL, -- OpenAI text-embedding-3-small usa 1536 dimensões
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 3. Criar índice para otimizar consultas vetoriais
-- HNSW é mais eficiente para grandes volumes de dados
CREATE INDEX IF NOT EXISTS documents_embedding_idx 
ON documents USING hnsw (embedding vector_cosine_ops);

-- Índice adicional para consultas por metadata
CREATE INDEX IF NOT EXISTS documents_metadata_idx 
ON documents USING GIN (metadata);

-- Índice para ordenação por data
CREATE INDEX IF NOT EXISTS documents_created_at_idx 
ON documents (created_at DESC);

-- 4. Função para busca por similaridade
CREATE OR REPLACE FUNCTION match_documents(
  query_embedding VECTOR(1536),
  similarity_threshold FLOAT DEFAULT 0.7,
  match_count INT DEFAULT 5
)
RETURNS TABLE(
  id BIGINT,
  content TEXT,
  metadata JSONB,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    documents.id,
    documents.content,
    documents.metadata,
    1 - (documents.embedding <=> query_embedding) AS similarity
  FROM documents
  WHERE 1 - (documents.embedding <=> query_embedding) > similarity_threshold
  ORDER BY similarity DESC
  LIMIT match_count;
END;
$$;

-- 5. Função para atualizar timestamp automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 6. Trigger para atualizar updated_at automaticamente
CREATE TRIGGER update_documents_updated_at 
    BEFORE UPDATE ON documents 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- 7. Função para estatísticas dos documentos
CREATE OR REPLACE FUNCTION get_documents_stats()
RETURNS TABLE(
  total_documents BIGINT,
  total_chunks BIGINT,
  avg_content_length FLOAT,
  latest_upload TIMESTAMP WITH TIME ZONE,
  categories JSONB
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*) as total_documents,
    COUNT(CASE WHEN metadata->>'chunkIndex' IS NOT NULL THEN 1 END) as total_chunks,
    AVG(LENGTH(content)) as avg_content_length,
    MAX(created_at) as latest_upload,
    jsonb_agg(DISTINCT metadata->>'category') FILTER (WHERE metadata->>'category' IS NOT NULL) as categories
  FROM documents;
END;
$$;

-- 8. Função para busca híbrida (texto + semântica)
CREATE OR REPLACE FUNCTION hybrid_search(
  query_text TEXT,
  query_embedding VECTOR(1536),
  similarity_threshold FLOAT DEFAULT 0.7,
  match_count INT DEFAULT 5
)
RETURNS TABLE(
  id BIGINT,
  content TEXT,
  metadata JSONB,
  similarity FLOAT,
  text_rank FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    documents.id,
    documents.content,
    documents.metadata,
    1 - (documents.embedding <=> query_embedding) AS similarity,
    ts_rank_cd(to_tsvector('portuguese', documents.content), plainto_tsquery('portuguese', query_text)) AS text_rank
  FROM documents
  WHERE 
    1 - (documents.embedding <=> query_embedding) > similarity_threshold
    OR to_tsvector('portuguese', documents.content) @@ plainto_tsquery('portuguese', query_text)
  ORDER BY 
    (1 - (documents.embedding <=> query_embedding)) * 0.7 + 
    ts_rank_cd(to_tsvector('portuguese', documents.content), plainto_tsquery('portuguese', query_text)) * 0.3 DESC
  LIMIT match_count;
END;
$$;

-- 9. View para facilitar consultas de documentos
CREATE OR REPLACE VIEW documents_summary AS
SELECT 
  id,
  metadata->>'title' as title,
  metadata->>'category' as category,
  metadata->>'source' as source,
  metadata->>'filename' as filename,
  LEFT(content, 150) || '...' as preview,
  LENGTH(content) as content_length,
  created_at,
  updated_at
FROM documents
ORDER BY created_at DESC;

-- 10. Função para limpeza de documentos antigos (opcional)
CREATE OR REPLACE FUNCTION cleanup_old_documents(
  days_old INT DEFAULT 365
)
RETURNS INT
LANGUAGE plpgsql
AS $$
DECLARE
  deleted_count INT;
BEGIN
  DELETE FROM documents 
  WHERE created_at < NOW() - INTERVAL '1 day' * days_old
  AND metadata->>'source' != 'default'; -- Preservar documentos padrão
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;

-- 11. Políticas de RLS (Row Level Security) - Opcional
-- Descomente se quiser adicionar segurança baseada em usuários

-- ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- CREATE POLICY "Users can view all documents" ON documents
--   FOR SELECT USING (true);

-- CREATE POLICY "Users can insert documents" ON documents
--   FOR INSERT WITH CHECK (true);

-- CREATE POLICY "Users can update their documents" ON documents
--   FOR UPDATE USING (metadata->>'user_id' = auth.uid()::text);

-- CREATE POLICY "Users can delete their documents" ON documents
--   FOR DELETE USING (metadata->>'user_id' = auth.uid()::text);

-- 12. Inserir alguns documentos de exemplo (opcional)
-- Descomente para adicionar dados de teste

/*
INSERT INTO documents (content, embedding, metadata) VALUES
(
  'RAG (Retrieval-Augmented Generation) é uma técnica que combina busca de informações com geração de texto para produzir respostas mais precisas e contextualmente relevantes.',
  '[0.1, 0.2, 0.3]'::vector, -- Substitua por um embedding real
  '{"title": "Introdução ao RAG", "category": "conceitos", "source": "default"}'::jsonb
);
*/

-- 13. Comentários para documentação
COMMENT ON TABLE documents IS 'Tabela principal para armazenar documentos e seus embeddings vetoriais';
COMMENT ON COLUMN documents.content IS 'Conteúdo textual do documento ou chunk';
COMMENT ON COLUMN documents.embedding IS 'Representação vetorial do conteúdo (1536 dimensões para OpenAI)';
COMMENT ON COLUMN documents.metadata IS 'Metadados do documento em formato JSON';

COMMENT ON FUNCTION match_documents IS 'Busca documentos por similaridade vetorial';
COMMENT ON FUNCTION hybrid_search IS 'Busca híbrida combinando similaridade vetorial e busca textual';
COMMENT ON FUNCTION get_documents_stats IS 'Retorna estatísticas gerais dos documentos';

-- Finalização
SELECT 'Configuração do banco RAG concluída com sucesso!' as status;
