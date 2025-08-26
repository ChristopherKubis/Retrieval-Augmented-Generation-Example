class SmartTextSplitter {
  constructor(options = {}) {
    this.chunkSize = options.chunkSize || 1500;
    this.chunkOverlap = options.chunkOverlap || 100;
    this.separators = options.separators || [
      '\n\n',    // Parágrafos
      '\n',      // Linhas
      '. ',      // Sentenças
      '! ',      // Exclamações
      '? ',      // Perguntas
      '; ',      // Ponto e vírgula
      ', ',      // Vírgulas
      ' '        // Espaços
    ];
  }

  splitText(text) {
    if (!text || text.length <= this.chunkSize) {
      return text ? [text] : [];
    }

    const chunks = [];
    let currentChunk = '';
    
    // Primeiro, tentar dividir por parágrafos
    const paragraphs = text.split('\n\n');
    
    for (const paragraph of paragraphs) {
      if (paragraph.trim().length === 0) continue;
      
      // Se o parágrafo é pequeno o suficiente, adicionar ao chunk atual
      if ((currentChunk + '\n\n' + paragraph).length <= this.chunkSize) {
        currentChunk = currentChunk ? currentChunk + '\n\n' + paragraph : paragraph;
      } else {
        // Salvar chunk atual se não está vazio
        if (currentChunk.trim()) {
          chunks.push(currentChunk.trim());
        }
        
        // Se o parágrafo é maior que o tamanho do chunk, dividir ele
        if (paragraph.length > this.chunkSize) {
          const subChunks = this.splitLargeParagraph(paragraph);
          chunks.push(...subChunks);
          currentChunk = '';
        } else {
          currentChunk = paragraph;
        }
      }
    }
    
    // Adicionar último chunk se não está vazio
    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim());
    }
    
    // Adicionar overlap entre chunks
    return this.addOverlap(chunks);
  }

  splitLargeParagraph(paragraph) {
    const chunks = [];
    const sentences = this.splitIntoSentences(paragraph);
    let currentChunk = '';
    
    for (const sentence of sentences) {
      if ((currentChunk + sentence).length <= this.chunkSize) {
        currentChunk += sentence;
      } else {
        if (currentChunk.trim()) {
          chunks.push(currentChunk.trim());
        }
        
        // Se a sentença é muito grande, dividir por palavras
        if (sentence.length > this.chunkSize) {
          const wordChunks = this.splitByWords(sentence);
          chunks.push(...wordChunks);
          currentChunk = '';
        } else {
          currentChunk = sentence;
        }
      }
    }
    
    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim());
    }
    
    return chunks;
  }

  splitIntoSentences(text) {
    // Regex para dividir por sentenças, considerando abreviações comuns
    const sentenceRegex = /(?<=[.!?])\s+(?=[A-Z])/g;
    const sentences = text.split(sentenceRegex);
    
    return sentences.filter(s => s.trim().length > 0);
  }

  splitByWords(text) {
    const words = text.split(' ');
    const chunks = [];
    let currentChunk = '';
    
    for (const word of words) {
      if ((currentChunk + ' ' + word).length <= this.chunkSize) {
        currentChunk = currentChunk ? currentChunk + ' ' + word : word;
      } else {
        if (currentChunk.trim()) {
          chunks.push(currentChunk.trim());
        }
        currentChunk = word;
      }
    }
    
    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim());
    }
    
    return chunks;
  }

  addOverlap(chunks) {
    if (chunks.length <= 1 || this.chunkOverlap <= 0) {
      return chunks;
    }
    
    const overlappedChunks = [chunks[0]];
    
    for (let i = 1; i < chunks.length; i++) {
      const prevChunk = chunks[i - 1];
      const currentChunk = chunks[i];
      
      // Extrair overlap do chunk anterior
      const overlap = this.extractOverlap(prevChunk);
      
      // Adicionar overlap ao início do chunk atual
      const overlappedChunk = overlap ? overlap + ' ' + currentChunk : currentChunk;
      
      overlappedChunks.push(overlappedChunk);
    }
    
    return overlappedChunks;
  }

  extractOverlap(text) {
    if (text.length <= this.chunkOverlap) {
      return text;
    }
    
    // Tentar extrair overlap preservando palavras completas
    const endPart = text.slice(-this.chunkOverlap);
    const spaceIndex = endPart.indexOf(' ');
    
    if (spaceIndex !== -1) {
      return endPart.slice(spaceIndex + 1);
    }
    
    return endPart;
  }

  // Método para analisar a qualidade da divisão
  analyzeChunks(chunks) {
    const analysis = {
      totalChunks: chunks.length,
      avgChunkSize: 0,
      minChunkSize: Infinity,
      maxChunkSize: 0,
      chunks: []
    };
    
    let totalSize = 0;
    
    chunks.forEach((chunk, index) => {
      const size = chunk.length;
      totalSize += size;
      
      analysis.minChunkSize = Math.min(analysis.minChunkSize, size);
      analysis.maxChunkSize = Math.max(analysis.maxChunkSize, size);
      
      analysis.chunks.push({
        index,
        size,
        preview: chunk.substring(0, 100) + (chunk.length > 100 ? '...' : '')
      });
    });
    
    analysis.avgChunkSize = Math.round(totalSize / chunks.length);
    analysis.minChunkSize = analysis.minChunkSize === Infinity ? 0 : analysis.minChunkSize;
    
    return analysis;
  }

  // Método para validar configuração
  validateConfig() {
    const issues = [];
    
    if (this.chunkSize < 100) {
      issues.push('Tamanho do chunk muito pequeno (mínimo recomendado: 100)');
    }
    
    if (this.chunkSize > 4000) {
      issues.push('Tamanho do chunk muito grande (máximo recomendado: 4000)');
    }
    
    if (this.chunkOverlap >= this.chunkSize) {
      issues.push('Overlap deve ser menor que o tamanho do chunk');
    }
    
    if (this.chunkOverlap < 0) {
      issues.push('Overlap não pode ser negativo');
    }
    
    return {
      valid: issues.length === 0,
      issues
    };
  }
}

module.exports = { SmartTextSplitter };
