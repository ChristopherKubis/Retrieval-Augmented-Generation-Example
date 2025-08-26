class RAGLogger {
  static logQuery(query, results, performance) {
    const logData = {
      type: 'QUERY',
      query: query.substring(0, 100) + (query.length > 100 ? '...' : ''),
      resultsCount: results.length,
      processingTime: performance.duration,
      fromCache: performance.fromCache || false,
      timestamp: new Date().toISOString(),
      level: 'info'
    };

    console.log(`🔍 [RAG QUERY] ${logData.query} | Results: ${logData.resultsCount} | Time: ${logData.processingTime}ms${logData.fromCache ? ' (cached)' : ''}`);
    
    // Em produção, você pode enviar para um serviço de logging
    if (process.env.NODE_ENV === 'production') {
      // Exemplo: enviar para serviço de logging externo
      // this.sendToExternalLogger(logData);
    }
  }

  static logError(error, context) {
    const logData = {
      type: 'ERROR',
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name
      },
      context,
      timestamp: new Date().toISOString(),
      level: 'error'
    };

    console.error(`❌ [RAG ERROR] ${error.message}`, {
      context,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });

    // Em produção, você pode enviar para um serviço de logging
    if (process.env.NODE_ENV === 'production') {
      // Exemplo: enviar para serviço de logging externo
      // this.sendToExternalLogger(logData);
    }
  }

  static logEmbeddingGeneration(text, embeddingDimensions, performance = {}) {
    const logData = {
      type: 'EMBEDDING',
      textLength: text.length,
      embeddingDimensions,
      processingTime: performance.duration || 0,
      fromCache: performance.fromCache || false,
      timestamp: new Date().toISOString(),
      level: 'info'
    };

    console.log(`🔢 [EMBEDDING] Text: ${text.length} chars | Dimensions: ${embeddingDimensions} | Time: ${logData.processingTime}ms${logData.fromCache ? ' (cached)' : ''}`);
  }

  static logDocumentProcessing(filename, chunks, performance = {}) {
    const logData = {
      type: 'DOCUMENT_PROCESSING',
      filename,
      chunksCreated: chunks,
      processingTime: performance.duration || 0,
      fileSize: performance.fileSize || 0,
      timestamp: new Date().toISOString(),
      level: 'info'
    };

    console.log(`📄 [DOCUMENT] ${filename} | Chunks: ${chunks} | Size: ${this.formatBytes(logData.fileSize)} | Time: ${logData.processingTime}ms`);
  }

  static logVectorStoreOperation(operation, details = {}) {
    const logData = {
      type: 'VECTOR_STORE',
      operation,
      details,
      timestamp: new Date().toISOString(),
      level: 'info'
    };

    console.log(`🗄️ [VECTOR STORE] ${operation}`, details);
  }

  static logCacheOperation(operation, hit = false, details = {}) {
    const logData = {
      type: 'CACHE',
      operation,
      hit,
      details,
      timestamp: new Date().toISOString(),
      level: 'info'
    };

    const emoji = hit ? '✅' : '❌';
    console.log(`💾 [CACHE ${emoji}] ${operation}`, details);
  }

  static logPerformanceMetrics(metrics) {
    const logData = {
      type: 'PERFORMANCE',
      metrics,
      timestamp: new Date().toISOString(),
      level: 'info'
    };

    console.log('📊 [PERFORMANCE METRICS]', {
      ...metrics,
      memoryUsage: this.formatBytes(process.memoryUsage().heapUsed),
      uptime: this.formatUptime(process.uptime())
    });
  }

  static logUserActivity(activity, details = {}) {
    const logData = {
      type: 'USER_ACTIVITY',
      activity,
      details,
      timestamp: new Date().toISOString(),
      level: 'info'
    };

    console.log(`👤 [USER] ${activity}`, details);
  }

  // Métodos utilitários
  static formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  static formatUptime(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${secs}s`;
    return `${secs}s`;
  }

  static createRequestId() {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }

  // Método para logs estruturados (JSON)
  static logStructured(type, data) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      type: type.toUpperCase(),
      requestId: this.createRequestId(),
      ...data
    };

    if (process.env.NODE_ENV === 'production') {
      console.log(JSON.stringify(logEntry));
    } else {
      console.log(`[${logEntry.type}]`, logEntry);
    }
  }

  // Método para medir tempo de execução
  static timeFunction(fn, label) {
    return async (...args) => {
      const startTime = Date.now();
      
      try {
        const result = await fn(...args);
        const duration = Date.now() - startTime;
        
        this.logPerformanceMetrics({
          function: label,
          duration,
          success: true
        });
        
        return result;
      } catch (error) {
        const duration = Date.now() - startTime;
        
        this.logPerformanceMetrics({
          function: label,
          duration,
          success: false,
          error: error.message
        });
        
        throw error;
      }
    };
  }

  // Middleware para logging de requisições Express
  static requestLogger() {
    return (req, res, next) => {
      const startTime = Date.now();
      const requestId = this.createRequestId();
      
      req.requestId = requestId;
      
      // Log da requisição
      this.logStructured('REQUEST', {
        requestId,
        method: req.method,
        url: req.url,
        userAgent: req.get('User-Agent'),
        ip: req.ip
      });
      
      // Override do res.end para capturar resposta
      const originalEnd = res.end;
      res.end = function(...args) {
        const duration = Date.now() - startTime;
        
        RAGLogger.logStructured('RESPONSE', {
          requestId,
          statusCode: res.statusCode,
          duration,
          method: req.method,
          url: req.url
        });
        
        originalEnd.apply(this, args);
      };
      
      next();
    };
  }
}

module.exports = { RAGLogger };
