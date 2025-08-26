# Dockerfile para aplicação RAG

# Estágio 1: Build do React
FROM node:18-alpine AS client-build

WORKDIR /app/client

# Copiar package.json do cliente
COPY client/package*.json ./
RUN npm ci --only=production

# Copiar código do cliente e fazer build
COPY client/ ./
RUN npm run build

# Estágio 2: Servidor Node.js
FROM node:18-alpine AS production

WORKDIR /app

# Instalar dependências do sistema
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    && rm -rf /var/cache/apk/*

# Copiar package.json do servidor
COPY package*.json ./
RUN npm ci --only=production

# Copiar código do servidor
COPY server/ ./server/

# Copiar build do React do estágio anterior
COPY --from=client-build /app/client/build ./client/build

# Copiar arquivos de configuração
COPY .env.example ./

# Criar usuário não-root
RUN addgroup -g 1001 -S nodejs
RUN adduser -S ragapp -u 1001
USER ragapp

# Expor porta
EXPOSE 3001

# Variáveis de ambiente padrão
ENV NODE_ENV=production
ENV PORT=3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/api/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })" || exit 1

# Comando para iniciar
CMD ["node", "server/index.js"]
