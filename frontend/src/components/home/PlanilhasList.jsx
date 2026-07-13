import { useState, useEffect } from 'react';
import api from '../../lib/api';
import { FaFileAlt, FaSpinner, FaCheck, FaExclamationTriangle, FaEye, FaTrash } from 'react-icons/fa';
import './PlanilhasList.css';

const PlanilhasList = ({ onViewDetails }) => {
  const [planilhas, setPlanilhas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Guardar tempo decorrido para itens pendentes
  const [timers, setTimers] = useState({});

  const fetchPlanilhas = async () => {
    try {
      const res = await api.get('/planilha/list');
      const data = Array.isArray(res.data) ? res.data : [];
      setPlanilhas(data);
      
      const initialTimers = {};
      const now = Date.now();
      data.forEach(p => {
        if (p.status === 'pendente') {
          const createdAt = new Date(p.created_at).getTime();
          initialTimers[p.id] = Math.floor((now - createdAt) / 1000);
        }
      });
      setTimers(initialTimers);
    } catch (err) {
      setError('Erro ao carregar levantamentos.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletar = async (id) => {
    if (!window.confirm("Deseja realmente excluir este levantamento?")) return;
    try {
      await api.delete(`/planilha/${id}`);
      setPlanilhas(current => current.filter(p => p.id !== id));
    } catch (e) {
      alert("Erro ao excluir levantamento.");
      console.error(e);
    }
  };

  useEffect(() => {
    fetchPlanilhas();
  }, []);

  // Timer Effect
  useEffect(() => {
    const pendentes = planilhas.filter(p => p.status === 'pendente');
    if (pendentes.length === 0) return;

    const interval = setInterval(() => {
      setTimers(prev => {
        const next = { ...prev };
        pendentes.forEach(p => {
          next[p.id] = (next[p.id] || 0) + 1;
        });
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [planilhas]);

  // Polling Effect
  useEffect(() => {
    const pendentes = planilhas.filter(p => p.status === 'pendente');
    if (pendentes.length === 0) return;

    const interval = setInterval(async () => {
      for (const p of pendentes) {
        try {
          const res = await api.get(`/planilha/${p.id}/status`);
          if (res.data) {
             setPlanilhas(current => 
               current.map(item => item.id === p.id ? { 
                 ...item, 
                 status: res.data.status,
                 progresso: res.data.progresso 
               } : item)
             );
          }
        } catch (e) {
          console.error("Erro no polling da planilha", p.id, e);
        }
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [planilhas]);

  const formatTime = (seconds) => {
    if (!seconds) return '00:00';
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(date);
  };

  if (loading) {
    return <div className="loading-state"><FaSpinner className="spin" /> Carregando levantamentos...</div>;
  }

  const total = planilhas.length;
  const concluidos = planilhas.filter(p => p.status === 'concluida').length;
  const processando = planilhas.filter(p => p.status === 'pendente').length;
  const erros = planilhas.filter(p => p.status === 'erro').length;

  return (
    <div className="planilhas-list-wrapper animate-fade-in">
      <div className="list-header">
        <h2>Meus Levantamentos</h2>
        <p>Acompanhe o status dos seus processamentos e acesse os resultados.</p>
      </div>

      <div className="metrics-cards">
        <div className="metric-card">
          <div className="metric-info">
            <span className="metric-label">Total Envios</span>
            <span className="metric-value">{total}</span>
          </div>
          <div className="metric-icon" style={{color: 'var(--primary-blue)', backgroundColor: '#eff6ff'}}><FaFileAlt /></div>
        </div>
        <div className="metric-card">
          <div className="metric-info">
            <span className="metric-label">Concluídos</span>
            <span className="metric-value">{concluidos}</span>
          </div>
          <div className="metric-icon" style={{color: '#15803d', backgroundColor: '#dcfce7'}}><FaCheck /></div>
        </div>
        <div className="metric-card">
          <div className="metric-info">
            <span className="metric-label">Processando</span>
            <span className="metric-value">{processando}</span>
          </div>
          <div className="metric-icon" style={{color: '#0369a1', backgroundColor: '#e0f2fe'}}><FaSpinner className={processando > 0 ? 'spin' : ''} /></div>
        </div>
        <div className="metric-card">
          <div className="metric-info">
            <span className="metric-label">Com Erro</span>
            <span className="metric-value">{erros}</span>
          </div>
          <div className="metric-icon" style={{color: '#b91c1c', backgroundColor: '#fee2e2'}}><FaExclamationTriangle /></div>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {planilhas.length === 0 ? (
        <div className="empty-state">
           <FaFileAlt className="empty-icon" />
           <h3>Nenhum levantamento encontrado</h3>
           <p>Vá em "Novo Levantamento" para importar a sua primeira planilha.</p>
        </div>
      ) : (
        <div className="table-card shadow-sm">
          <div className="table-container">
            <table className="list-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Data</th>
                <th>Nome do Arquivo</th>
                <th>Itens</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {planilhas.map((planilha, idx) => (
                <tr key={planilha.id} className={planilha.status === 'pendente' ? 'row-pending' : ''}>
                  <td>{planilhas.length - idx}</td>
                  <td>{formatDate(planilha.created_at)}</td>
                  <td className="font-semibold text-primary">{planilha.nome_arquivo}</td>
                  <td>{planilha.total_itens}</td>
                  <td>
                    {planilha.status === 'pendente' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span className="badge badge-pending">
                          <FaSpinner className="spin" /> Processando... {formatTime(timers[planilha.id])}
                        </span>
                        {planilha.progresso && (
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                            {planilha.progresso.concluidos} / {planilha.progresso.total} itens
                          </div>
                        )}
                      </div>
                    )}
                    {planilha.status === 'concluida' && (
                      <span className="badge badge-success"><FaCheck /> Concluído</span>
                    )}
                    {planilha.status === 'erro' && (
                      <span className="badge badge-error"><FaExclamationTriangle /> Erro</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        className="view-btn"
                        disabled={planilha.status !== 'concluida'}
                        onClick={() => onViewDetails(planilha.id, planilha.nome_arquivo)}
                        title={planilha.status === 'pendente' ? 'Aguarde o processamento' : 'Ver Resultados'}
                      >
                        <FaEye /> Abrir
                      </button>
                      <button 
                        className="view-btn"
                        style={{ color: '#dc2626' }}
                        onClick={() => handleDeletar(planilha.id)}
                        title="Excluir"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
};

export default PlanilhasList;
