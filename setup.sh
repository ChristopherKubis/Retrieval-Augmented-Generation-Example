#!/bin/bash

# Script de inicialização do projeto RAG

echo "🚀 Inicializando projeto RAG..."

# Verificar se o Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Por favor, instale Node.js 18 ou superior."
    exit 1
fi

# Verificar versão do Node.js
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js versão 18+ é necessária. Versão atual: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) encontrado"

# Instalar dependências do projeto principal
echo "📦 Instalando dependências do servidor..."
npm install

# Instalar dependências do cliente
echo "📦 Instalando dependências do cliente..."
cd client
npm install
cd ..

# Verificar se o arquivo .env.local existe
if [ ! -f ".env.local" ]; then
    echo "⚠️  Arquivo .env.local não encontrado"
    echo "📝 Copiando .env.example para .env.local..."
    cp .env.example .env.local
    echo "🔧 Por favor, configure suas variáveis de ambiente em .env.local"
    echo ""
    echo "Variáveis necessárias:"
    echo "- OPENAI_API_KEY: Sua chave da API OpenAI"
    echo "- SUPABASE_URL: URL do seu projeto Supabase"
    echo "- SUPABASE_ANON_KEY: Chave anônima do Supabase"
    echo "- SUPABASE_SERVICE_KEY: Chave de serviço do Supabase"
    echo ""
    read -p "Pressione Enter após configurar as variáveis de ambiente..."
fi

# Verificar se as variáveis essenciais estão definidas
source .env.local 2>/dev/null || true

if [ -z "$OPENAI_API_KEY" ] || [ -z "$SUPABASE_URL" ] || [ -z "$SUPABASE_ANON_KEY" ]; then
    echo "❌ Variáveis de ambiente não configuradas corretamente"
    echo "Por favor, configure .env.local com suas credenciais"
    exit 1
fi

echo "✅ Variáveis de ambiente configuradas"

# Verificar conectividade com OpenAI
echo "🔍 Testando conexão com OpenAI..."
curl -s -H "Authorization: Bearer $OPENAI_API_KEY" \
     "https://api.openai.com/v1/models" > /dev/null

if [ $? -eq 0 ]; then
    echo "✅ Conexão com OpenAI funcionando"
else
    echo "⚠️  Problema na conexão com OpenAI - verifique sua API key"
fi

# Verificar conectividade com Supabase
echo "🔍 Testando conexão com Supabase..."
curl -s -H "apikey: $SUPABASE_ANON_KEY" \
     "$SUPABASE_URL/rest/v1/" > /dev/null

if [ $? -eq 0 ]; then
    echo "✅ Conexão com Supabase funcionando"
else
    echo "⚠️  Problema na conexão com Supabase - verifique suas credenciais"
fi

echo ""
echo "🎉 Projeto RAG configurado com sucesso!"
echo ""
echo "📋 Próximos passos:"
echo "1. Execute 'npm run dev' para iniciar em desenvolvimento"
echo "2. Execute 'npm run build && npm start' para produção"
echo "3. Execute 'docker-compose up' para usar Docker"
echo ""
echo "📖 Documentação disponível em:"
echo "- README.md"
echo "- docs/"
echo ""
echo "🌐 URLs:"
echo "- Frontend: http://localhost:3000"
echo "- Backend: http://localhost:3001"
echo "- API Health: http://localhost:3001/api/health"
echo ""
