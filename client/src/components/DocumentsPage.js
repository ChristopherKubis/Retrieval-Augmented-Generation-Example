import React, { useState, useEffect, useRef } from 'react';
import { documentService } from '../services/api';

const DocumentsPage = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState([]);
  const [textInput, setTextInput] = useState('');
  const [textTitle, setTextTitle] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadDocuments();
  }, [currentPage]);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const response = await documentService.listDocuments(currentPage);
      setDocuments(response.documents);
      setPagination(response.pagination);
    } catch (error) {
      console.error('Erro ao carregar documentos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return;

    setUploading(true);
    setUploadProgress([]);

    const formData = new FormData();
    Array.from(files).forEach(file => {
      formData.append('documents', file);
    });

    try {
      const response = await documentService.uploadDocuments(formData);
      
      // Mostrar progresso dos uploads
      setUploadProgress(response.results);
      
      // Recarregar lista de documentos
      await loadDocuments();
      
      // Limpar input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

    } catch (error) {
      console.error('Erro no upload:', error);
      setUploadProgress([{
        filename: 'Upload',
        status: 'error',
        error: error.message
      }]);
    } finally {
      setUploading(false);
    }
  };

  const handleTextSubmit = async (e) => {
    e.preventDefault();
    if (!textInput.trim()) return;

    setUploading(true);

    try {
      await documentService.addText({
        content: textInput,
        title: textTitle || 'Texto sem título',
        metadata: {
          category: 'texto_direto',
          source: 'input_usuario'
        }
      });

      setTextInput('');
      setTextTitle('');
      setShowTextInput(false);
      await loadDocuments();

    } catch (error) {
      console.error('Erro ao adicionar texto:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (id, title) => {
    if (!window.confirm(`Tem certeza que deseja deletar "${title}"?`)) {
      return;
    }

    try {
      await documentService.deleteDocument(id);
      await loadDocuments();
    } catch (error) {
      console.error('Erro ao deletar documento:', error);
      alert('Erro ao deletar documento');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('dragover');
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
    handleFileUpload(e.dataTransfer.files);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const getSourceIcon = (source) => {
    switch (source) {
      case 'upload': return '📁';
      case 'default': return '⚙️';
      case 'input_usuario': return '✏️';
      default: return '📄';
    }
  };

  return (
    <div className="documents-container">
      <div className="documents-header">
        <h2>📄 Gerenciar Documentos</h2>
        <div className="header-actions">
          <button 
            className="btn btn-secondary"
            onClick={() => setShowTextInput(!showTextInput)}
          >
            ✏️ Adicionar Texto
          </button>
        </div>
      </div>

      {/* Seção de Upload */}
      <div className="upload-section">
        <h3>📤 Upload de Documentos</h3>
        
        <div 
          className="upload-area"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="upload-icon">📁</div>
          <div className="upload-text">
            <strong>Clique aqui ou arraste arquivos</strong>
            <br />
            Formatos suportados: PDF, TXT, MD (máx. 10MB cada)
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.txt,.md"
            onChange={(e) => handleFileUpload(e.target.files)}
            className="upload-input"
          />
        </div>

        {/* Progresso do Upload */}
        {uploadProgress.length > 0 && (
          <div className="upload-progress mt-3">
            <h4>📊 Resultados do Upload:</h4>
            {uploadProgress.map((result, index) => (
              <div key={index} className={`upload-result ${result.status}`}>
                <span className="filename">{result.filename}</span>
                <span className="status">
                  {result.status === 'success' ? '✅' : '❌'}
                  {result.status === 'success' 
                    ? ` ${result.documentsCreated} chunks criados`
                    : ` ${result.error}`
                  }
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Seção de Texto Direto */}
      {showTextInput && (
        <div className="text-input-section">
          <h3>✏️ Adicionar Texto Diretamente</h3>
          <form onSubmit={handleTextSubmit}>
            <div className="form-group">
              <input
                type="text"
                placeholder="Título do texto (opcional)"
                value={textTitle}
                onChange={(e) => setTextTitle(e.target.value)}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <textarea
                placeholder="Digite ou cole o texto aqui..."
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                className="form-textarea"
                rows="6"
                required
              />
            </div>
            <div className="form-actions">
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={uploading || !textInput.trim()}
              >
                {uploading ? '⏳ Processando...' : '💾 Salvar Texto'}
              </button>
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => setShowTextInput(false)}
              >
                ❌ Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Documentos */}
      <div className="documents-list">
        <div className="list-header">
          <h3>📚 Documentos na Base de Conhecimento</h3>
          {pagination.total && (
            <span className="document-count">
              {pagination.total} documento(s) total
            </span>
          )}
        </div>

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <span>Carregando documentos...</span>
          </div>
        ) : documents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h4>Nenhum documento encontrado</h4>
            <p>Faça upload de documentos para começar a usar o sistema RAG.</p>
          </div>
        ) : (
          <>
            {documents.map((doc) => (
              <div key={doc.id} className="document-item">
                <div className="document-header">
                  <div className="document-title">
                    {getSourceIcon(doc.source)} {doc.title}
                  </div>
                  <div className="document-actions">
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteDocument(doc.id, doc.title)}
                      title="Deletar documento"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                <div className="document-meta">
                  <span className="category">🏷️ {doc.category}</span>
                  <span className="date">📅 {formatDate(doc.createdAt)}</span>
                  <span className="source">📍 {doc.source}</span>
                </div>
                
                <div className="document-preview">
                  {doc.preview}
                </div>
              </div>
            ))}

            {/* Paginação */}
            {pagination.pages > 1 && (
              <div className="pagination">
                <button 
                  className="btn btn-secondary"
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  ⬅️ Anterior
                </button>
                
                <span className="page-info">
                  Página {currentPage} de {pagination.pages}
                </span>
                
                <button 
                  className="btn btn-secondary"
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === pagination.pages}
                >
                  Próxima ➡️
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default DocumentsPage;
