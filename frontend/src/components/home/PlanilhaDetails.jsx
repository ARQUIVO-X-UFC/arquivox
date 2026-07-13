import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import { FaArrowLeft, FaFileExport, FaSearch, FaSpinner, FaChevronDown, FaChevronUp } from 'react-icons/fa';

const PlanilhaDetails = ({ planilhaId, planilhaNome, onBack }) => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('relevance');
  const [expandedRows, setExpandedRows] = useState([]);

  const toggleRow = (id) => {
    setExpandedRows(prev => prev.includes(id) ? prev.filter(rId => rId !== id) : [...prev, id]);
  };

  const fetchDetails = async () => {
    try {
      const res = await api.get(`/planilha/${planilhaId}`);
      if (res.data && res.data.resultado) {
        setResults(res.data.resultado);
      }
    } catch (err) {
      console.error(err);
      setError('Erro ao carregar detalhes da planilha.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [planilhaId]);

  // Polling para atualizar itens pendentes em tempo real
  useEffect(() => {
    const pendentes = results.filter(item => item.status === 'pendente');
    if (pendentes.length === 0) return;

    const interval = setInterval(() => {
      fetchDetails();
    }, 3000);

    return () => clearInterval(interval);
  }, [results]);

  const downloadProcessed = async () => {
    try {
      const response = await api.get(`/planilha/${planilhaId}/download`);
      const { csv, nome_arquivo } = response.data;
      
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", nome_arquivo);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Erro ao baixar:", err);
      alert("Erro ao baixar arquivo processado.");
    }
  };

  if (loading) {
    return <div className="loading-state"><FaSpinner className="spin" /> Carregando resultados...</div>;
  }

  if (error) {
    return (
      <div className="results-view animate-fade-in">
        <button className="back-to-upload-btn" onClick={onBack} style={{marginBottom: '20px', width: 'fit-content'}}>
          <FaArrowLeft /> Voltar
        </button>
        <div className="error-box">{error}</div>
      </div>
    );
  }

  let filteredResults = results.filter(item => {
    const nomeBusca = item.nome || '';
    const categoriaBusca = item.resultado?.Categoria || item.resultado?.categoria_nome || '';
    return nomeBusca.toLowerCase().includes(searchTerm.toLowerCase()) || 
           categoriaBusca.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const parsePrice = (preco) => {
    if (typeof preco === 'number') return preco;
    if (typeof preco === 'string') {
      const numStr = preco.replace(/[R$\s]/g, '').replace('.', '').replace(',', '.');
      const val = parseFloat(numStr);
      return isNaN(val) ? 0 : val;
    }
    return 0;
  };

  const getOffers = (item) => {
    const res = item.resultado || {};
    if (res.ofertas_encontradas && Array.isArray(res.ofertas_encontradas) && res.ofertas_encontradas.length > 0) {
      return res.ofertas_encontradas;
    }
    return [];
  };

  const extractPrice = (item) => {
    const offers = getOffers(item);
    if (offers.length > 0) {
      let sum = 0;
      let count = 0;
      offers.forEach(off => {
        const val = parsePrice(off.valor);
        if (val > 0) { sum += val; count++; }
      });
      if (count > 0) return sum / count;
    }
    const res = item.resultado || {};
    return parsePrice(res.Preço || res.preco_estimado || '-');
  };

  if (sortBy === 'price_asc') {
    filteredResults.sort((a, b) => extractPrice(a) - extractPrice(b));
  } else if (sortBy === 'price_desc') {
    filteredResults.sort((a, b) => extractPrice(b) - extractPrice(a));
  } else if (sortBy === 'name_asc') {
    filteredResults.sort((a, b) => {
      const nameA = (a.nome || '').toLowerCase();
      const nameB = (b.nome || '').toLowerCase();
      return nameA.localeCompare(nameB);
    });
  }

  return (
    <div className="results-view animate-fade-in">
      <div className="results-header">
        <button className="back-to-upload-btn" onClick={onBack}>
          <FaArrowLeft /> Meus Levantamentos
        </button>
        <div className="results-title-group">
          <h2>Resultado do Processamento</h2>
          <p>Arquivo: {planilhaNome || 'Levantamento'}</p>
        </div>
        <button className="export-btn" onClick={downloadProcessed}>
          <FaFileExport /> Exportar CSV
        </button>
      </div>

      <div className="table-controls">
        <div className="search-bar">
          <FaSearch className="search-bar-icon" />
          <input 
            type="text" 
            placeholder="Buscar produto, categoria, característica..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="sorting-group">
          <label>Ordenar por:</label>
          <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="relevance">Relevância (Padrão)</option>
            <option value="price_asc">Menor Preço</option>
            <option value="price_desc">Maior Preço</option>
            <option value="name_asc">Nome (A-Z)</option>
          </select>
        </div>
      </div>

      <div className="table-card shadow-sm">
        <div className="table-container">
          <table className="results-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Produto</th>
                <th>Quantidade</th>
                <th>Característica</th>
                <th>Categoria</th>
                <th>Preço Estimado</th>
                <th>Link Fonte</th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.map((item, idx) => {
                const res = item.resultado || {};
                const caracteristicaStr = item.caracteristica || '-';
                const catNome = res.Categoria || res.categoria_nome || (item.status === 'pendente' ? '...' : 'NÃO CATEGORIZADO');
                
                const offers = getOffers(item);
                const avgPrice = extractPrice(item);
                let precoStr = '-';
                
                if (avgPrice > 0) {
                  precoStr = `R$ ${avgPrice.toFixed(2).replace('.',',')}`;
                }

                const isExpanded = expandedRows.includes(item.id || idx);

                return (
                  <React.Fragment key={item.id || idx}>
                  <tr className={isExpanded ? 'expanded-parent' : ''}>
                    <td>{idx + 1}</td>
                    <td>{item.nome || '-'}</td>
                    <td>{item.quantidade || '-'}</td>
                    <td>{caracteristicaStr}</td>
                    <td>
                      {item.status === 'pendente' ? (
                        <span className="badge badge-pending"><FaSpinner className="spin"/> Buscando...</span>
                      ) : (
                        <span className="category-badge">{catNome}</span>
                      )}
                    </td>
                    <td className="price-cell">
                      {item.status === 'pendente' ? '-' : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span style={{ fontWeight: '600' }}>{precoStr}</span>
                          {offers.length > 1 && (
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Média ({offers.length} cot.)</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td>
                      {item.status === 'pendente' ? (
                         '-'
                      ) : offers.length > 0 ? (
                        <button className="btn btn-secondary" onClick={() => toggleRow(item.id || idx)} style={{ padding: '6px 12px', fontSize: '12px' }}>
                          {isExpanded ? 'Ocultar' : `Ver Ofertas (${offers.length})`}
                        </button>
                      ) : (
                         '-'
                      )}
                    </td>
                  </tr>
                  {isExpanded && offers.length > 0 && (
                    <tr className="expanded-row">
                      <td colSpan="7" style={{ padding: '16px', backgroundColor: 'var(--surface-color)', borderBottom: '1px solid var(--border-color)' }}>
                        <div style={{ padding: '16px', backgroundColor: 'var(--bg-color)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                          <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: 'var(--text-color)' }}>Cotações Encontradas</h4>
                          <table className="results-table" style={{ margin: 0 }}>
                            <thead>
                              <tr>
                                <th style={{ padding: '8px' }}>Loja</th>
                                <th style={{ padding: '8px' }}>Preço Unitário</th>
                                <th style={{ padding: '8px' }}>Link</th>
                              </tr>
                            </thead>
                            <tbody>
                              {offers.map((off, oIdx) => {
                                const pVal = parsePrice(off.valor);
                                const pStr = pVal > 0 ? `R$ ${pVal.toFixed(2).replace('.',',')}` : '-';
                                return (
                                  <tr key={oIdx}>
                                    <td style={{ padding: '8px' }}>{off.loja || off.fonte || 'Não informada'}</td>
                                    <td style={{ padding: '8px', fontWeight: '500' }}>{pStr}</td>
                                    <td style={{ padding: '8px' }}>
                                      {off.links_referencia ? (
                                        <a href={off.links_referencia} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-blue)', textDecoration: 'underline' }}>Acessar Link</a>
                                      ) : '-'}
                                    </td>
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                  </React.Fragment>
                );
              })}
              
              {filteredResults.length === 0 && (
                <tr>
                  <td colSpan="7" className="no-results-td">
                    Nenhum produto encontrado na busca.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PlanilhaDetails;
