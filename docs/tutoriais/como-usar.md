# Tutorial: Como usar a Aplicação RAG

## Introdução

Este tutorial ensina como usar efetivamente a aplicação RAG para obter respostas precisas baseadas em sua base de conhecimento.

## Primeiros Passos

### 1. Acessando a Aplicação

1. **Ambiente de Desenvolvimento**:
   ```bash
   npm run dev
   ```
   Acesse: http://localhost:3000

2. **Ambiente de Produção**:
   Acesse a URL fornecida pelo deploy

### 2. Interface Principal

A aplicação possui três seções principais:

#### 💬 Chat
- Interface principal para fazer perguntas
- Histórico de conversas
- Exibição de fontes consultadas

#### 📄 Documentos
- Upload de novos documentos
- Visualização da base de conhecimento
- Gerenciamento de arquivos

#### 📊 Status
- Monitoramento do sistema
- Estatísticas de uso
- Informações técnicas

## Usando o Chat

### Fazendo Perguntas

1. **Digite sua pergunta** na caixa de texto
2. **Pressione Enter** ou clique no botão enviar
3. **Aguarde a resposta** baseada nos documentos

### Dicas para Melhores Resultados

#### Seja Específico
❌ **Ruim**: "Como funciona?"
✅ **Bom**: "Como funciona o sistema de embeddings no RAG?"

#### Use Termos Técnicos
❌ **Ruim**: "Como fazer a coisa do upload?"
✅ **Bom**: "Como fazer upload de documentos PDF?"

#### Contextualize sua Pergunta
❌ **Ruim**: "Erro 500"
✅ **Bom**: "O que significa erro 500 na API do RAG?"

### Comandos Especiais

#### `status`
Mostra informações do sistema:
```
status
```

#### `ajuda` ou `help`
Exibe guia de uso:
```
ajuda
```

### Interpretando Respostas

#### Resposta Principal
- Texto gerado pelo modelo de linguagem
- Baseado apenas nos documentos da base

#### Fontes Consultadas
- Documentos que foram usados
- Nível de relevância (0-100%)
- Preview do conteúdo

#### Metadados
- Tempo de processamento
- Número de documentos consultados
- Timestamp da resposta

## Gerenciando Documentos

### Upload de Arquivos

#### Formatos Suportados
- **PDF**: Documentos complexos
- **TXT**: Texto simples
- **MD**: Arquivos Markdown

#### Como Fazer Upload

1. **Via Interface Web**:
   - Acesse a seção "Documentos"
   - Clique na área de upload
   - Selecione os arquivos
   - Aguarde o processamento

2. **Via Drag & Drop**:
   - Arraste arquivos para a área designada
   - Solte os arquivos
   - Confirme o upload

### Adicionando Texto Direto

1. **Clique em "Adicionar Texto"**
2. **Digite o título** (opcional)
3. **Cole ou digite o conteúdo**
4. **Clique em "Salvar Texto"**

### Gerenciando a Base

#### Visualizando Documentos
- Lista todos os documentos carregados
- Mostra metadados (data, categoria, fonte)
- Exibe preview do conteúdo

#### Deletando Documentos
- Clique no ícone 🗑️
- Confirme a exclusão
- Documento será removido da base

## Monitoramento

### Página de Status

#### Informações do Servidor
- Status da aplicação
- Tempo de atividade
- Uso de memória

#### Status do RAG
- Estado do vector store
- Número de documentos
- Configurações ativas

#### Serviços Externos
- Conexão OpenAI
- Status Supabase
- Cache Redis

### Recarregando Documentos

Se houver problemas, você pode recarregar a base:

1. **Acesse a página Status**
2. **Clique em "Recarregar Documentos"**
3. **Aguarde o processamento**
4. **Verifique se o problema foi resolvido**

## Solução de Problemas

### Problemas Comuns

#### "Erro de conexão com o servidor"
**Causa**: Backend não está rodando
**Solução**: 
```bash
npm run server
```

#### "Não encontrei informações relevantes"
**Causa**: Pergunta muito específica ou base vazia
**Solução**:
- Reformule a pergunta
- Adicione mais documentos
- Use termos mais gerais

#### "Tempo limite excedido"
**Causa**: Consulta muito complexa
**Solução**:
- Simplifique a pergunta
- Verifique conexão com APIs
- Aguarde e tente novamente

### Verificações Básicas

#### 1. Status do Sistema
```
Acesse /status e verifique:
- ✅ Vector Store: Ativo
- ✅ Documentos: > 0
- ✅ OpenAI: Configurado
- ✅ Supabase: Conectado
```

#### 2. Logs do Servidor
```bash
# Verifique os logs para erros
npm run server
```

#### 3. Configuração de Ambiente
```bash
# Verifique se as variáveis estão definidas
cat .env.local
```

## Otimização de Uso

### Para Desenvolvedores

#### Configurações Avançadas
- Ajustar chunk size para seu domínio
- Personalizar similarity threshold
- Otimizar cache settings

#### Monitoramento
- Acompanhar métricas de performance
- Analisar padrões de uso
- Otimizar consultas frequentes

### Para Usuários Finais

#### Organização de Documentos
- Use títulos descritivos
- Mantenha documentos atualizados
- Organize por categorias

#### Estratégias de Consulta
- Comece com perguntas gerais
- Refine com detalhes específicos
- Use o histórico como referência

## Recursos Avançados

### Integração com APIs

A aplicação expõe APIs REST:

```javascript
// Consulta via API
POST /api/rag/chat
{
  "query": "Sua pergunta aqui",
  "options": {
    "maxDocuments": 5,
    "useCache": true
  }
}
```

### Personalização

#### Configurações via Ambiente
```bash
# Ajustar parâmetros RAG
CHUNK_SIZE=1500
CHUNK_OVERLAP=100
SIMILARITY_THRESHOLD=0.7
MAX_DOCUMENTS_PER_QUERY=5
```

#### Customização de Interface
- Modifique componentes React
- Ajuste estilos CSS
- Adicione funcionalidades

## Próximos Passos

1. **Explore os documentos de exemplo**
2. **Faça upload de seus próprios documentos**
3. **Teste diferentes tipos de perguntas**
4. **Monitore a performance do sistema**
5. **Personalize conforme suas necessidades**

## Suporte

- 📖 Documentação completa em `/docs`
- 🐛 Issues no GitHub
- 💬 Chat da comunidade
- 📧 Email de suporte

Agora você está pronto para usar efetivamente a aplicação RAG!
