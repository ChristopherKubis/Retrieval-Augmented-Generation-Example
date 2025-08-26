import axios from 'axios';

// Configuração base do axios
const api = axios.create({
  baseURL: process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:3001/api',
  timeout: 30000, // 30 segundos
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    
    if (error.code === 'ECONNABORTED') {
      throw new Error('Timeout: A requisição demorou muito para responder');
    }
    
    if (error.response) {
      // Erro com resposta do servidor
      const message = error.response.data?.error || error.response.data?.message || 'Erro do servidor';
      throw new Error(message);
    } else if (error.request) {
      // Erro de rede
      throw new Error('Erro de conexão: Não foi possível conectar ao servidor');
    } else {
      // Outro tipo de erro
      throw new Error(error.message || 'Erro desconhecido');
    }
  }
);

// Serviço RAG
export const ragService = {
  async chat(query, options = {}) {
    const response = await api.post('/rag/chat', { query, options });
    return response.data;
  },

  async getStatus() {
    const response = await api.get('/rag/status');
    return response.data;
  },

  async reloadDocuments() {
    const response = await api.post('/rag/reload');
    return response.data;
  },

  async getHealth() {
    const response = await api.get('/health');
    return response.data;
  }
};

// Serviço de Documentos
export const documentService = {
  async listDocuments(page = 1, limit = 20) {
    const response = await api.get(`/documents?page=${page}&limit=${limit}`);
    return response.data;
  },

  async uploadDocuments(formData) {
    const response = await api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 120000, // 2 minutos para uploads
    });
    return response.data;
  },

  async addText(textData) {
    const response = await api.post('/documents/text', textData);
    return response.data;
  },

  async deleteDocument(id) {
    const response = await api.delete(`/documents/${id}`);
    return response.data;
  },

  async getDocumentStats() {
    const response = await api.get('/documents/stats');
    return response.data;
  }
};

// Serviços utilitários
export const utilsService = {
  async testConnection() {
    try {
      const response = await api.get('/health');
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  formatError(error) {
    if (typeof error === 'string') return error;
    return error.message || 'Erro desconhecido';
  },

  async retryRequest(requestFn, maxRetries = 3, delay = 1000) {
    let lastError;
    
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await requestFn();
      } catch (error) {
        lastError = error;
        if (i < maxRetries - 1) {
          await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
        }
      }
    }
    
    throw lastError;
  }
};

export default api;
