import { useState, useRef, useEffect } from 'react';
import DashboardLayout from '../dashboard/DashboardLayout';
import api from '../../lib/api';
import { 
  FaUpload, 
  FaDownload
} from 'react-icons/fa';
import PlanilhasList from './PlanilhasList';
import PlanilhaDetails from './PlanilhaDetails';
import './Home.css';

const Home = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('list');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  
  // Controle de Visualização
  const [selectedPlanilhaId, setSelectedPlanilhaId] = useState(null);
  const [selectedPlanilhaNome, setSelectedPlanilhaNome] = useState('');

  const fileInputRef = useRef(null);

  const handleFileUpload = async (file) => {
    if (!file) return;
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      await api.post('/planilha/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      // Redireciona para a lista após upload iniciar com sucesso!
      setActiveTab('list');
      
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Erro ao enviar planilha.');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) handleFileUpload(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) {
      handleFileUpload(file);
    } else {
      setError('Formato inválido. Por favor, envie apenas arquivos CSV.');
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  const downloadTemplate = () => {
    const csvContent = "nome;quantidade;caracteristica\nNotebook Core i5;5;16GB RAM\nCadeira Ergonômica;10;Apoio de braço\n";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "modelo_planilha_edital.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderTabContent = () => {
    if (activeTab === 'list') {
      return (
        <PlanilhasList 
          onViewDetails={(id, nome) => {
            setSelectedPlanilhaId(id);
            setSelectedPlanilhaNome(nome);
            setActiveTab('details');
          }} 
        />
      );
    }
    
    if (activeTab === 'details' && selectedPlanilhaId) {
      return (
        <PlanilhaDetails 
          planilhaId={selectedPlanilhaId}
          planilhaNome={selectedPlanilhaNome}
          onBack={() => setActiveTab('list')}
        />
      );
    }

    if (activeTab !== 'import') {
      return (
        <div className="tab-placeholder animate-fade-in">
          <div className="placeholder-card">
            <h3>Módulo em Desenvolvimento</h3>
            <p>Este recurso estará disponível na próxima versão do sistema.</p>
          </div>
        </div>
      );
    }

    return (
      <div className="price-survey-wrapper animate-fade-in">
        <div className="price-survey-header">
          <h2>Importar Levantamento</h2>
          <p>Envie sua lista de produtos em formato CSV para categorização e precificação automática.</p>
        </div>

        {error && <div className="upload-error-box animate-fade-in">{error}</div>}

        <div className="main-survey-layout">
          {/* Lado Esquerdo - Upload Card */}
          <div 
            className={`upload-card ${isDragging ? 'dragging' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={triggerFileSelect}
          >
            <div className="upload-icon-container">
              <FaUpload className="upload-arrow-icon" />
            </div>
            <h3 className="upload-main-text">Arraste seu arquivo CSV para cá</h3>
            <p className="upload-sub-text">
              ou selecione um arquivo direto do seu computador.<br/>
              Tamanho máximo: 5MB
            </p>
            <button className="select-csv-btn" type="button">Selecionar Arquivo</button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept=".csv" 
              style={{ display: 'none' }} 
            />
          </div>

          {/* Lado Direito - Como funciona / Download */}
          <div className="how-it-works-card">
            <h3>Baixe o modelo padrão</h3>
            <p className="upload-sub-text" style={{marginBottom: '20px'}}>
              Para garantir que a IA processe perfeitamente, utilize o nosso modelo com as colunas corretas:
            </p>
            <ul className="steps-list" style={{marginBottom: '20px'}}>
              <li>
                <span className="step-num">1</span>
                <span className="step-text"><span className="badge-column">nome</span> do item</span>
              </li>
              <li>
                <span className="step-num">2</span>
                <span className="step-text"><span className="badge-column">quantidade</span></span>
              </li>
              <li>
                <span className="step-num">3</span>
                <span className="step-text"><span className="badge-column">caracteristica</span> (descritivo)</span>
              </li>
            </ul>
            <button className="download-model-btn" onClick={downloadTemplate}>
              <FaDownload style={{marginRight: '8px'}} /> Baixar Modelo .CSV
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout 
      user={user} 
      onLogout={onLogout} 
      activeTab={activeTab} 
      onTabChange={setActiveTab}
    >
      <div className="home-content">
        {renderTabContent()}
      </div>
    </DashboardLayout>
  );
};

export default Home;