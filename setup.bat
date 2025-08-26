@echo off
REM Script de inicialização do projeto RAG para Windows

echo 🚀 Inicializando projeto RAG...

REM Verificar se o Node.js está instalado
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js não encontrado. Por favor, instale Node.js 18 ou superior.
    pause
    exit /b 1
)

echo ✅ Node.js encontrado

REM Instalar dependências do projeto principal
echo 📦 Instalando dependências do servidor...
npm install

REM Instalar dependências do cliente
echo 📦 Instalando dependências do cliente...
cd client
npm install
cd ..

REM Verificar se o arquivo .env.local existe
if not exist ".env.local" (
    echo ⚠️  Arquivo .env.local não encontrado
    echo 📝 Copiando .env.example para .env.local...
    copy .env.example .env.local
    echo 🔧 Por favor, configure suas variáveis de ambiente em .env.local
    echo.
    echo Variáveis necessárias:
    echo - OPENAI_API_KEY: Sua chave da API OpenAI
    echo - SUPABASE_URL: URL do seu projeto Supabase
    echo - SUPABASE_ANON_KEY: Chave anônima do Supabase
    echo - SUPABASE_SERVICE_KEY: Chave de serviço do Supabase
    echo.
    pause
)

echo ✅ Configuração inicial concluída

echo.
echo 🎉 Projeto RAG configurado com sucesso!
echo.
echo 📋 Próximos passos:
echo 1. Configure o arquivo .env.local com suas credenciais
echo 2. Execute 'npm run dev' para iniciar em desenvolvimento
echo 3. Execute 'npm run build' e 'npm start' para produção
echo.
echo 📖 Documentação disponível em:
echo - README.md
echo - docs/
echo.
echo 🌐 URLs:
echo - Frontend: http://localhost:3000
echo - Backend: http://localhost:3001
echo - API Health: http://localhost:3001/api/health
echo.

pause
