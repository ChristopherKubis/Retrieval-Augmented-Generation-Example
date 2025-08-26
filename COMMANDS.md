# Comandos Úteis - Projeto RAG

Este arquivo contém comandos úteis para desenvolvimento, manutenção e deploy do projeto RAG.

## 🚀 Inicialização

### Primeira vez
```bash
# Windows
setup.bat

# Linux/Mac
chmod +x setup.sh
./setup.sh
```

### Desenvolvimento
```bash
# Iniciar servidor e cliente simultaneamente
npm run dev

# Apenas servidor
npm run server

# Apenas cliente
cd client && npm start
```

## 📦 Gerenciamento de Dependências

### Atualizar dependências
```bash
# Servidor
npm update

# Cliente
cd client && npm update
```

### Auditar segurança
```bash
# Servidor
npm audit

# Cliente
cd client && npm audit
```

### Instalar nova dependência
```bash
# Servidor
npm install <package-name>

# Cliente
cd client && npm install <package-name>
```

## 🔧 Desenvolvimento

### Limpar cache
```bash
# Limpar node_modules
rm -rf node_modules client/node_modules
npm run install-all

# Limpar build
rm -rf client/build
```

### Verificar código
```bash
# ESLint (se configurado)
npm run lint

# Prettier (se configurado)
npm run format
```

### Testes
```bash
# Servidor
npm test

# Cliente
cd client && npm test
```

## 🗄️ Banco de Dados

### Configurar Supabase
```sql
-- Executar no SQL Editor do Supabase
\i config/database.sql
```

### Backup de documentos
```bash
# Exportar documentos via API
curl -X GET "http://localhost:3001/api/documents?limit=1000" > backup.json
```

### Limpar base vetorial
```bash
# Via API
curl -X DELETE "http://localhost:3001/api/documents/clear"
```

## 🐳 Docker

### Build e execução
```bash
# Build da imagem
docker build -t rag-app .

# Executar container
docker run -p 3001:3001 --env-file .env.local rag-app

# Docker Compose
docker-compose up

# Com Redis
docker-compose up -d
```

### Logs e debug
```bash
# Logs do container
docker logs rag-app

# Entrar no container
docker exec -it rag-app sh

# Limpar containers
docker-compose down
docker system prune
```

## 🚀 Deploy

### Build de produção
```bash
# Build do cliente
cd client && npm run build

# Testar build localmente
npm start
```

### Deploy Vercel
```bash
# Instalar CLI
npm i -g vercel

# Deploy
vercel

# Deploy de produção
vercel --prod
```

### Deploy Railway
```bash
# Conectar repositório
railway login
railway link

# Deploy
railway up
```

### Deploy manual
```bash
# Build
npm run build

# Copiar arquivos para servidor
rsync -av . user@server:/path/to/app

# Instalar dependências no servidor
ssh user@server "cd /path/to/app && npm ci --only=production"

# Reiniciar serviço
ssh user@server "pm2 restart rag-app"
```

## 📊 Monitoramento

### Logs do servidor
```bash
# Logs em tempo real
tail -f logs/app.log

# Últimas 100 linhas
tail -n 100 logs/app.log

# Filtrar erros
grep "ERROR" logs/app.log
```

### Performance
```bash
# Uso de memória
ps aux | grep node

# CPU e memória em tempo real
top -p $(pgrep node)

# Estatísticas do Node.js
node --inspect server/index.js
```

### Health checks
```bash
# Status da aplicação
curl http://localhost:3001/api/health

# Status do RAG
curl http://localhost:3001/api/rag/status

# Teste de conectividade
curl -X POST http://localhost:3001/api/rag/chat \
  -H "Content-Type: application/json" \
  -d '{"query": "status"}'
```

## 🔧 Troubleshooting

### Problemas comuns

#### Porta em uso
```bash
# Encontrar processo usando a porta
lsof -i :3001

# Matar processo
kill -9 <PID>

# Usar porta diferente
PORT=3002 npm start
```

#### Problemas de memória
```bash
# Aumentar limite de memória
node --max-old-space-size=4096 server/index.js

# Monitorar uso
node --inspect --inspect-port=9229 server/index.js
```

#### Cache corrompido
```bash
# Limpar cache do npm
npm cache clean --force

# Limpar cache do Redis
redis-cli FLUSHALL
```

### Logs de debug
```bash
# Modo debug
DEBUG=* npm run server

# Debug específico
DEBUG=rag:* npm run server
```

## 🧪 Testes

### Testes unitários
```bash
# Servidor
npm test

# Cliente
cd client && npm test

# Coverage
npm run test:coverage
```

### Testes de integração
```bash
# Testar API
curl -X POST http://localhost:3001/api/rag/chat \
  -H "Content-Type: application/json" \
  -d '{"query": "teste de integração"}'

# Testar upload
curl -X POST http://localhost:3001/api/documents/upload \
  -F "documents=@test.txt"
```

### Testes de carga
```bash
# Usar ab (Apache Bench)
ab -n 100 -c 10 http://localhost:3001/api/health

# Usar wrk
wrk -t12 -c400 -d30s http://localhost:3001/api/health
```

## 📝 Documentação

### Gerar documentação da API
```bash
# Se usando JSDoc
npm run docs

# Swagger/OpenAPI
npm run swagger
```

### Atualizar README
```bash
# Gerar TOC automático
npx markdown-toc README.md
```

## 🔐 Segurança

### Auditoria de dependências
```bash
# NPM audit
npm audit

# Fix vulnerabilidades
npm audit fix

# Dependabot no GitHub
# Configurar em .github/dependabot.yml
```

### Variáveis de ambiente
```bash
# Verificar se não há credenciais no código
grep -r "sk-" . --exclude-dir=node_modules
grep -r "password" . --exclude-dir=node_modules

# Validar .env
cat .env.local | grep -v "^#" | grep "="
```

## 🔄 Manutenção

### Backup regular
```bash
# Script de backup
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p backups
tar -czf backups/rag_backup_$DATE.tar.gz \
  --exclude=node_modules \
  --exclude=client/build \
  --exclude=.git \
  .
```

### Rotação de logs
```bash
# Configurar logrotate
sudo vim /etc/logrotate.d/rag-app
```

### Atualizações
```bash
# Verificar versões desatualizadas
npm outdated

# Atualizar dependências
npm update

# Atualizar Node.js
nvm install node --reinstall-packages-from=current
```

Este arquivo serve como referência rápida para todas as operações comuns do projeto RAG.
