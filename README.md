# Aplicação RAG (Retrieval-Augmented Generation)

Este projeto implementa uma aplicação completa de RAG usando React no frontend e Node.js no backend.

## 🚀 Características

- **Frontend React** com interface de chat intuitiva
- **Backend Node.js** com LangChain para processamento RAG
- **Supabase** como banco de dados vetorial
- **Redis** para cache de embeddings e respostas
- **OpenAI Embeddings** para geração de vetores
- **Suporte a múltiplos formatos** de documentos (PDF, TXT, etc.)

## 📋 Pré-requisitos

- Node.js 18+
- Conta OpenAI com API Key
- Conta Supabase
- Redis (opcional, para cache)

## 🛠️ Instalação

1. Clone o repositório:
```bash
git clone <repository-url>
cd Retrieval-Augmented-Generation-Example
```

2. Instale as dependências:
```bash
npm run install-all
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env.local
# Edite o arquivo .env.local com suas credenciais
```

4. Configure o banco de dados Supabase:
```bash
# Execute os scripts SQL em config/database.sql no seu projeto Supabase
```

## 🚀 Como usar

### Desenvolvimento
```bash
npm run dev
```

### Produção
```bash
npm run build
npm start
```

## 📁 Estrutura do Projeto

```
rag-react-app/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/    # Componentes React
│   │   ├── hooks/         # Custom hooks
│   │   ├── services/      # Serviços de API
│   │   └── utils/         # Utilitários
├── server/                # Backend Node.js
│   ├── api/              # Rotas da API
│   ├── services/         # Serviços de negócio
│   └── utils/            # Utilitários do servidor
├── docs/                 # Base de conhecimento
└── config/               # Configurações
```

## 🔧 Configuração

### Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
# OpenAI
OPENAI_API_KEY=your_openai_api_key

# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_supabase_service_key

# Redis (opcional)
REDIS_URL=your_redis_url

# Servidor
PORT=3001
NODE_ENV=development
```

### Banco de Dados Supabase

Execute os comandos SQL em `config/database.sql` no seu projeto Supabase para criar as tabelas necessárias.

## 🤖 Como funciona

1. **Ingestão de Documentos**: Documentos são carregados, divididos em chunks e convertidos em embeddings
2. **Armazenamento Vetorial**: Embeddings são armazenados no Supabase com busca por similaridade
3. **Consulta RAG**: Usuário faz pergunta → Sistema busca documentos relevantes → LLM gera resposta contextualizada
4. **Cache Inteligente**: Embeddings e respostas são cacheadas para melhor performance

## 📚 Recursos Avançados

- **Chunking Inteligente**: Divisão de texto que preserva contexto semântico
- **Cache Multi-camada**: Redis para embeddings e respostas frequentes
- **Monitoramento**: Logs detalhados de performance e uso
- **Escalabilidade**: Arquitetura preparada para produção

## 🛡️ Segurança

- Validação de entrada
- Rate limiting
- Sanitização de dados
- Autenticação JWT (implementar se necessário)

## 📈 Performance

- Cache de embeddings
- Otimização de consultas vetoriais
- Paginação de resultados
- Compressão de respostas

## 🚀 Deploy

### Docker
```bash
docker build -t rag-app .
docker run -p 3000:3000 rag-app
```

### Vercel/Netlify
Siga as instruções específicas de cada plataforma.

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 📞 Suporte

- 📧 Email: suporte@exemplo.com
- 💬 Discord: [Link do servidor]
- 📖 Documentação: [Link da documentação]
