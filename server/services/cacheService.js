const Redis = require('ioredis');
const crypto = require('crypto');

class RAGCacheService {
  constructor() {
    this.redis = null;
    this.cacheTTL = parseInt(process.env.CACHE_TTL) || 3600; // 1 hora
    this.cacheEnabled = process.env.ENABLE_CACHE === 'true';
    
    if (this.cacheEnabled && process.env.REDIS_URL) {
      try {
        this.redis = new Redis(process.env.REDIS_URL, {
          retryDelayOnFailover: 100,
          maxRetriesPerRequest: 3,
          lazyConnect: true
        });
        
        this.redis.on('connect', () => {
          console.log('✅ Redis conectado com sucesso');
        });
        
        this.redis.on('error', (err) => {
          console.warn('⚠️ Erro no Redis (cache desabilitado):', err.message);
          this.cacheEnabled = false;
        });
      } catch (error) {
        console.warn('⚠️ Redis não disponível (cache desabilitado):', error.message);
        this.cacheEnabled = false;
      }
    }
  }

  hashText(text) {
    return crypto
      .createHash('sha256')
      .update(text.toLowerCase().trim())
      .digest('hex');
  }

  async getCachedEmbedding(text) {
    if (!this.cacheEnabled || !this.redis) return null;
    
    try {
      const key = `embedding:${this.hashText(text)}`;
      const cached = await this.redis.get(key);
      
      if (cached) {
        return JSON.parse(cached);
      }
      
      return null;
    } catch (error) {
      console.warn('Erro ao buscar embedding no cache:', error.message);
      return null;
    }
  }

  async cacheEmbedding(text, embedding) {
    if (!this.cacheEnabled || !this.redis) return false;
    
    try {
      const key = `embedding:${this.hashText(text)}`;
      await this.redis.setex(
        key, 
        this.cacheTTL, 
        JSON.stringify(embedding)
      );
      return true;
    } catch (error) {
      console.warn('Erro ao cachear embedding:', error.message);
      return false;
    }
  }

  async getCachedResponse(query) {
    if (!this.cacheEnabled || !this.redis) return null;
    
    try {
      const key = `response:${this.hashText(query)}`;
      const cached = await this.redis.get(key);
      
      if (cached) {
        return JSON.parse(cached);
      }
      
      return null;
    } catch (error) {
      console.warn('Erro ao buscar resposta no cache:', error.message);
      return null;
    }
  }

  async cacheResponse(query, response) {
    if (!this.cacheEnabled || !this.redis) return false;
    
    try {
      const key = `response:${this.hashText(query)}`;
      const cacheData = {
        ...response,
        cachedAt: new Date().toISOString()
      };
      
      await this.redis.setex(
        key, 
        this.cacheTTL, 
        JSON.stringify(cacheData)
      );
      return true;
    } catch (error) {
      console.warn('Erro ao cachear resposta:', error.message);
      return false;
    }
  }

  async clearCache() {
    if (!this.cacheEnabled || !this.redis) return false;
    
    try {
      // Limpar cache de embeddings
      const embeddingKeys = await this.redis.keys('embedding:*');
      if (embeddingKeys.length > 0) {
        await this.redis.del(...embeddingKeys);
      }
      
      // Limpar cache de respostas
      const responseKeys = await this.redis.keys('response:*');
      if (responseKeys.length > 0) {
        await this.redis.del(...responseKeys);
      }
      
      console.log(`🧹 Cache limpo: ${embeddingKeys.length + responseKeys.length} chaves removidas`);
      return true;
    } catch (error) {
      console.warn('Erro ao limpar cache:', error.message);
      return false;
    }
  }

  async getCacheStats() {
    if (!this.cacheEnabled || !this.redis) {
      return {
        enabled: false,
        message: 'Cache não disponível'
      };
    }
    
    try {
      const embeddingKeys = await this.redis.keys('embedding:*');
      const responseKeys = await this.redis.keys('response:*');
      const info = await this.redis.info('memory');
      
      return {
        enabled: true,
        embeddingsCached: embeddingKeys.length,
        responsesCached: responseKeys.length,
        totalKeys: embeddingKeys.length + responseKeys.length,
        ttl: this.cacheTTL,
        memoryInfo: this.parseRedisMemoryInfo(info)
      };
    } catch (error) {
      return {
        enabled: false,
        error: error.message
      };
    }
  }

  parseRedisMemoryInfo(info) {
    const lines = info.split('\r\n');
    const memoryInfo = {};
    
    lines.forEach(line => {
      if (line.startsWith('used_memory:')) {
        memoryInfo.used = parseInt(line.split(':')[1]);
      }
      if (line.startsWith('used_memory_human:')) {
        memoryInfo.usedHuman = line.split(':')[1];
      }
    });
    
    return memoryInfo;
  }

  async disconnect() {
    if (this.redis) {
      await this.redis.disconnect();
    }
  }
}

module.exports = { RAGCacheService };
