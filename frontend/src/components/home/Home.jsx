import { useState, useRef, Fragment } from 'react';
import Papa from 'papaparse';
import DashboardLayout from '../dashboard/DashboardLayout';
import { 
  FaUpload, 
  FaDownload, 
  FaArrowLeft, 
  FaTruck, 
  FaDollarSign, 
  FaCheck, 
  FaExclamationTriangle,
  FaFileExport,
  FaSearch,
  FaBuilding,
  FaClock,
  FaSlidersH,
  FaChevronDown,
  FaChevronUp
} from 'react-icons/fa';
import './Home.css';

// Mock Banco de dados de fornecedores filiados ao governo
const MOCK_SUPPLIERS = [
  { id: 1, name: "Distribuidora Federal de Alimentos S.A.", categories: ["alimentos", "perecíveis", "bebidas"], quality: 4.8, priceFactor: 0.85, deliveryDays: 5 },
  { id: 2, name: "Brasil Logística & Suprimentos Ltda", categories: ["papelaria", "escritório", "limpeza"], quality: 4.3, priceFactor: 0.90, deliveryDays: 3 },
  { id: 3, name: "Tecnologia Pública Nacional", categories: ["tecnologia", "informática", "eletrônicos"], quality: 4.9, priceFactor: 0.95, deliveryDays: 4 },
  { id: 4, name: "Suprimentos do Sul Eireli", categories: ["papelaria", "limpeza", "escritório"], quality: 3.9, priceFactor: 0.80, deliveryDays: 10 },
  { id: 5, name: "Inovação Tech Distribuidora", categories: ["tecnologia", "informática", "comunicação"], quality: 4.7, priceFactor: 0.92, deliveryDays: 6 },
  { id: 6, name: "Aliança Alimentícia do Nordeste", categories: ["alimentos", "perecíveis"], quality: 4.5, priceFactor: 0.82, deliveryDays: 7 },
  { id: 7, name: "Móveis Office Federal", categories: ["móveis", "escritório", "mobiliário"], quality: 4.6, priceFactor: 0.93, deliveryDays: 12 },
  { id: 8, name: "Ferramentas & Construção Forte", categories: ["construção", "ferramentas", "manutenção"], quality: 4.0, priceFactor: 0.88, deliveryDays: 8 },
  { id: 9, name: "Saúde & Vida Prod. Médicos", categories: ["saúde", "médico", "hospitalar"], quality: 4.9, priceFactor: 0.87, deliveryDays: 2 },
  { id: 10, name: "Fardamentos Brasil Ltda", categories: ["vestuário", "fardamento", "têxtil"], quality: 4.2, priceFactor: 0.89, deliveryDays: 9 }
];

const Home = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('import');
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [csvData, setCsvData] = useState([]);
  const [results, setResults] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('economy'); 
  const [expandedRows, setExpandedRows] = useState({});
  const fileInputRef = useRef(null);

  const toggleRow = (id) => {
    setExpandedRows(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleSelectOffer = (productId, offerIndex) => {
    setResults(prevResults => 
      prevResults.map(item => {
        if (item.id === productId) {
          return {
            ...item,
            selectedOffer: item.allOffers[offerIndex]
          };
        }
        return item;
      })
    );
  };

  const matchSuppliers = (products) => {
    return products.map((prod, index) => {
      const prodCategory = (prod.categoria || 'geral').toLowerCase().trim();
      const budgetPrice = parseFloat(prod.preco || 0);
      const quantity = parseInt(prod.quantidade || 1);

      const categoryPrefix = prodCategory.substring(0, 3).toUpperCase();
      const uniqueCode = `BR-GOV-${categoryPrefix}-${10000 + index}`;

      let candidates = MOCK_SUPPLIERS.filter(sup => 
        sup.categories.some(cat => prodCategory.includes(cat) || cat.includes(prodCategory))
      );

      if (candidates.length === 0) {
        candidates = MOCK_SUPPLIERS;
      }

      const offers = candidates.map(sup => {
        const offerPrice = budgetPrice * sup.priceFactor;
        const totalValue = offerPrice * quantity;
        const budgetTotal = budgetPrice * quantity;
        const savings = budgetTotal - totalValue;
        const savingsPercent = ((budgetPrice - offerPrice) / budgetPrice) * 100;

        const score = (sup.quality * 15) + ((1 - sup.priceFactor) * 100) - (sup.deliveryDays * 1.5);

        return {
          supplier: sup.name,
          quality: sup.quality,
          deliveryDays: sup.deliveryDays,
          offerPrice,
          totalValue,
          savings,
          savingsPercent,
          score
        };
      });

      offers.sort((a, b) => b.score - a.score);

      const selectedOffer = offers[0];

      return {
        id: index,
        code: uniqueCode,
        name: prod.produto || 'Produto sem nome',
        quantity,
        category: prod.categoria || 'Geral',
        budgetPrice,
        budgetTotal: budgetPrice * quantity,
        selectedOffer,
        allOffers: offers
      };
    });
  };

  const processCSV = (file) => {
    if (!file) return;
    setLoading(true);
    setError('');

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (parsedResults) => {
        const data = parsedResults.data;
        
        if (data.length === 0) {
          setError('A planilha importada está vazia.');
          setLoading(false);
          return;
        }

        const firstRow = data[0];
        const requiredCols = ['produto', 'quantidade', 'categoria', 'preco'];
        const missingCols = requiredCols.filter(col => !(col in firstRow));

        if (missingCols.length > 0) {
          setError(`Colunas obrigatórias ausentes: ${missingCols.join(', ')}.`);
          setLoading(false);
          return;
        }

        setTimeout(() => {
          try {
            const matchedData = matchSuppliers(data);
            setCsvData(data);
            setResults(matchedData);
            setLoading(false);
          } catch (err) {
            setError('Erro ao processar os dados da planilha. Verifique se os formatos dos valores estão corretos.');
            setLoading(false);
          }
        }, 1500); 
      },
      error: () => {
        setError('Erro ao analisar o arquivo CSV.');
        setLoading(false);
      }
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) processCSV(file);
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
      processCSV(file);
    } else {
      setError('Formato inválido. Por favor, envie apenas arquivos CSV.');
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  const downloadTemplate = () => {
    const csvContent = "produto,quantidade,categoria,preco\nNotebook Core i5,5,tecnologia,4500.00\nCadeira de Escritório Ergonômica,10,móveis,1200.00\nPapel A4 Resma,50,papelaria,32.00\nDetergente Líquido 5L,12,limpeza,28.50\n";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "modelo_planilha_edital.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Função refatorada para gerar o CSV simplificado
  const exportResultsCSV = () => {
    const header = ["Nome", "Categoria", "Quantidade", "Preço Base (Un)", "Fornecedor Escolhido", "Preço Ofertado (Un)", "Valor Total", "Prazo de Entrega (Dias)", "Economia (%)"];
    const rows = results.map(item => [
      item.name,
      item.category,
      item.quantity,
      item.budgetPrice.toFixed(2),
      item.selectedOffer.supplier,
      item.selectedOffer.offerPrice.toFixed(2),
      item.selectedOffer.totalValue.toFixed(2),
      item.selectedOffer.deliveryDays,
      item.selectedOffer.savingsPercent.toFixed(0)
    ]);

    const csvContent = [header, ...rows].map(e => e.map(val => `"${val}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "produtos_selecionados.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetUpload = () => {
    setResults([]);
    setCsvData([]);
    setError('');
  };

  const getFilteredAndSortedResults = () => {
    let filtered = results.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.selectedOffer.supplier.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortBy === 'economy') {
      filtered.sort((a, b) => b.selectedOffer.savingsPercent - a.selectedOffer.savingsPercent);
    } else if (sortBy === 'price') {
      filtered.sort((a, b) => a.selectedOffer.offerPrice - b.selectedOffer.offerPrice);
    } else if (sortBy === 'delivery') {
      filtered.sort((a, b) => a.selectedOffer.deliveryDays - b.selectedOffer.deliveryDays);
    }

    return filtered;
  };

  const renderTabContent = () => {
    if (activeTab !== 'import') {
      return (
        <div className="tab-placeholder animate-fade-in">
          <div className="placeholder-card">
            <h3>Módulo em Desenvolvimento</h3>
            <p>Este recurso ({activeTab === 'analytics' ? 'Análises' : activeTab === 'suppliers' ? 'Fornecedores' : activeTab === 'reports' ? 'Relatórios' : 'Configurações'}) estará disponível na próxima versão do sistema.</p>
          </div>
        </div>
      );
    }

    if (results.length > 0) {
      const displayResults = getFilteredAndSortedResults();
      const totalBudget = results.reduce((acc, curr) => acc + curr.budgetTotal, 0);
      const totalOffer = results.reduce((acc, curr) => acc + curr.selectedOffer.totalValue, 0);
      const totalSavings = totalBudget - totalOffer;
      const avgDelivery = (results.reduce((acc, curr) => acc + curr.selectedOffer.deliveryDays, 0) / results.length).toFixed(0);

      return (
        <div className="results-view animate-fade-in">
          <div className="results-header">
            <button className="back-to-upload-btn" onClick={resetUpload}>
              <FaArrowLeft /> Novo Levantamento
            </button>
            <div className="results-title-group">
              <h2>Resultado do Levantamento</h2>
              <p>Comparamos as ofertas de fornecedores governamentais qualificados para a sua planilha.</p>
            </div>
            <button className="export-btn" onClick={exportResultsCSV}>
              <FaFileExport /> Exportar Relatório CSV
            </button>
          </div>

          <div className="metrics-grid">
            <div className="metric-card shadow-sm">
              <span className="metric-title">Economia Estimada</span>
              <div className="metric-val text-success">
                R$ {totalSavings.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <span className="metric-desc">
                {((totalSavings / totalBudget) * 100).toFixed(1)}% de redução de custo
              </span>
            </div>

            <div className="metric-card shadow-sm">
              <span className="metric-title">Prazo Médio de Entrega</span>
              <div className="metric-val text-warning">
                {avgDelivery} <span className="metric-unit">dias</span>
              </div>
              <span className="metric-desc">Logística integrada de ponta</span>
            </div>
          </div>

          <div className="table-controls shadow-sm">
            <div className="search-bar">
              <FaSearch className="search-bar-icon" />
              <input 
                type="text" 
                placeholder="Buscar por produto, categoria, código ou fornecedor..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="sorting-group">
              <label>Ordenar por:</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sort-select">
                <option value="economy">Maior Economia (%)</option>
                <option value="price">Menor Preço Ofertado</option>
                <option value="delivery">Menor Prazo de Entrega</option>
              </select>
            </div>
          </div>

          <div className="table-container shadow-sm">
            <table className="results-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}></th>
                  <th>Código Único</th>
                  <th>Produto</th>
                  <th>Categoria</th>
                  <th>Qtd</th>
                  <th>Preço Base (Un)</th>
                  <th>Preço Selecionado</th>
                  <th>Fornecedor Escolhido</th>
                  <th>Prazo</th>
                  <th>Economia</th>
                </tr>
              </thead>
              <tbody>
                {displayResults.length > 0 ? (
                  displayResults.map(item => {
                    const isExpanded = expandedRows[item.id];
                    return (
                      <Fragment key={item.id}>
                        <tr className={isExpanded ? 'row-expanded' : ''}>
                          <td>
                            <button 
                              className="expand-btn-toggle" 
                              onClick={() => toggleRow(item.id)}
                              title={isExpanded ? "Ocultar ofertas" : "Ver todas as ofertas"}
                            >
                              {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                            </button>
                          </td>
                          <td className="font-mono text-muted text-xs">{item.code}</td>
                          <td className="font-semibold">{item.name}</td>
                          <td><span className="badge-category">{item.category}</span></td>
                          <td className="text-center">{item.quantity}</td>
                          <td className="text-right">R$ {item.budgetPrice.toFixed(2)}</td>
                          <td className="text-right font-bold text-primary">R$ {item.selectedOffer.offerPrice.toFixed(2)}</td>
                          <td>
                            <div className="supplier-cell">
                              <FaBuilding className="supplier-icon" />
                              <span className="supplier-name" title={item.selectedOffer.supplier}>{item.selectedOffer.supplier}</span>
                            </div>
                          </td>
                          <td>
                            <div className="delivery-cell">
                              <FaClock className="clock-icon" />
                              <span>{item.selectedOffer.deliveryDays}d</span>
                            </div>
                          </td>
                          <td>
                            <span className="badge-economy">
                              -{item.selectedOffer.savingsPercent.toFixed(0)}%
                            </span>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr className="offers-subrow">
                            <td colSpan="10">
                              <div className="offers-details-container">
                                <h4>Ofertas Disponíveis para este Produto:</h4>
                                <table className="sub-table">
                                  <thead>
                                    <tr>
                                      <th>Fornecedor</th>
                                      <th>Preço Unitário</th>
                                      <th>Valor Total</th>
                                      <th>Prazo</th>
                                      <th>Economia</th>
                                      <th>Ação</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {item.allOffers.map((offer, oIndex) => {
                                      const isSelected = item.selectedOffer.supplier === offer.supplier;
                                      return (
                                        <tr key={oIndex} className={isSelected ? 'subrow-selected' : ''}>
                                          <td>
                                            <div className="supplier-cell">
                                              <FaBuilding className="supplier-icon" />
                                              <span>{offer.supplier}</span>
                                            </div>
                                          </td>
                                          <td>R$ {offer.offerPrice.toFixed(2)}</td>
                                          <td className="font-semibold">R$ {offer.totalValue.toFixed(2)}</td>
                                          <td>{offer.deliveryDays} dias</td>
                                          <td>
                                            <span className="badge-economy">
                                              -{offer.savingsPercent.toFixed(0)}%
                                            </span>
                                          </td>
                                          <td>
                                            <button 
                                              className={`select-offer-btn ${isSelected ? 'selected' : ''}`}
                                              onClick={() => handleSelectOffer(item.id, oIndex)}
                                              disabled={isSelected}
                                            >
                                              {isSelected ? 'Selecionado' : 'Selecionar'}
                                            </button>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="10" className="no-results-td">Nenhum produto atende aos critérios de pesquisa.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    return (
      <div className="price-survey-container animate-fade-in-up">
        <div className="main-survey-layout">
          <div 
            className={`upload-card ${isDragging ? 'dragging' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept=".csv"
              style={{ display: 'none' }}
            />
            <div className="upload-icon-container">
              <FaUpload className="upload-arrow-icon" />
            </div>
            
            <h3 className="upload-main-text">Envie a planilha CSV do edital</h3>
            <p className="upload-sub-text">
              Arraste o arquivo ou clique para selecionar. Colunas aceitas:
              <br />
              <span className="badge-column">produto</span>, <span className="badge-column">quantidade</span>, <span className="badge-column">categoria</span>, <span className="badge-column">preco</span>
            </p>

            {error && <div className="upload-error-box"><FaExclamationTriangle /> {error}</div>}

            <button 
              className="select-csv-btn" 
              onClick={triggerFileSelect}
              disabled={loading}
            >
              {loading ? 'Analisando planilha...' : 'Selecionar CSV'}
            </button>
          </div>

          <div className="how-it-works-card">
            <h3>Como funciona</h3>
            <ol className="steps-list">
              <li>
                <span className="step-num">1</span>
                <span className="step-text">Envie a planilha CSV disponibilizada pelo órgão.</span>
              </li>
              <li>
                <span className="step-num">2</span>
                <span className="step-text">Confira os produtos importados.</span>
              </li>
              <li>
                <span className="step-num">3</span>
                <span className="step-text">Execute o levantamento nos filiados.</span>
              </li>
              <li>
                <span className="step-num">4</span>
                <span className="step-text">Baixe o comparativo consolidado.</span>
              </li>
            </ol>

            <button className="download-model-btn" onClick={downloadTemplate}>
              Baixar modelo de planilha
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
      <div className="price-survey-wrapper">
        <div className="price-survey-header">
          <h2>Levantamento de preços</h2>
          <p>Importe a planilha do governo com os produtos e compare ofertas de fornecedores filiados.</p>
        </div>
        {renderTabContent()}
      </div>
    </DashboardLayout>
  );
};

export default Home;