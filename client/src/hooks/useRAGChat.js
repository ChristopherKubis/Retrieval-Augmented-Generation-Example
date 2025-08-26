import { useState, useCallback } from 'react';
import { ragService } from '../services/api';

export function useRAGChat() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = useCallback(async (query) => {
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    
    // Adiciona mensagem do usuário
    const userMessage = {
      type: 'user',
      content: query,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMessage]);

    try {
      // Comandos especiais
      if (query.toLowerCase() === 'status') {
        const statusResponse = await ragService.getStatus();
        const assistantMessage = {
          type: 'assistant',
          content: `**Status do Sistema:**\n\n✅ Vector Store: ${statusResponse.vectorStoreReady ? 'Ativo' : 'Inativo'}\n📊 Documentos: ${statusResponse.documentsCount}\n🧠 Modelo: ${statusResponse.llmModel}\n💾 Cache: ${statusResponse.cacheEnabled ? 'Habilitado' : 'Desabilitado'}`,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, assistantMessage]);
        return;
      }

      if (query.toLowerCase().includes('ajuda') || query.toLowerCase().includes('help')) {
        const assistantMessage = {
          type: 'assistant',
          content: `**Como usar o RAG Chat:**\n\n1. 💬 **Faça perguntas** - Digite qualquer pergunta e eu buscarei na base de conhecimento\n2. 📄 **Upload documentos** - Vá em "Documentos" para adicionar arquivos PDF, TXT ou MD\n3. 📊 **Verifique status** - Digite "status" ou visite a página Status\n\n**Dicas:**\n- Seja específico em suas perguntas\n- Use termos técnicos quando apropriado\n- Reformule se não obtiver o resultado esperado\n\n**Comandos especiais:**\n- \`status\` - Mostra informações do sistema\n- \`ajuda\` - Mostra este guia`,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, assistantMessage]);
        return;
      }

      // Chamada normal para API RAG
      const response = await ragService.chat(query);
      
      // Adiciona resposta do assistente
      const assistantMessage = {
        type: 'assistant',
        content: response.response,
        sources: response.sources,
        metadata: response.metadata,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, assistantMessage]);

    } catch (error) {
      console.error('Erro na consulta RAG:', error);
      
      let errorMessage = 'Erro ao processar sua consulta.';
      
      if (error.message.includes('fetch')) {
        errorMessage = 'Erro de conexão com o servidor. Verifique se o backend está rodando.';
      } else if (error.message.includes('404')) {
        errorMessage = 'Serviço não encontrado. Verifique a configuração do servidor.';
      } else if (error.message.includes('500')) {
        errorMessage = 'Erro interno do servidor. Tente novamente em alguns momentos.';
      }
      
      setError(errorMessage);
      
      const errorResponse = {
        type: 'error',
        content: errorMessage,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  const removeMessage = useCallback((index) => {
    setMessages(prev => prev.filter((_, i) => i !== index));
  }, []);

  return { 
    messages, 
    sendMessage, 
    isLoading, 
    error,
    clearMessages,
    removeMessage
  };
}
