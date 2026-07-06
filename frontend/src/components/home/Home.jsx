import { useState, useEffect } from 'react';
import {
  FaSignOutAlt,
  FaTerminal,
  FaShieldAlt,
  FaFolderOpen,
  FaDatabase,
  FaServer,
  FaSignal,
  FaPlus,
  FaTrashAlt,
  FaSearch
} from 'react-icons/fa';
import './Home.css';

const Home = ({ user, onLogout }) => {
  const [logs, setLogs] = useState([
    { id: 1, type: 'info', category: 'SYSTEM', message: 'Sistema de arquivos criptografados carregado com sucesso.', time: '14:02:22' },
    { id: 2, type: 'warning', category: 'SECURITY', message: 'Tentativa de login bloqueada na porta 8080.', time: '14:05:10' },
    { id: 3, type: 'success', category: 'ACCESS', message: 'Acesso autorizado para o Agente ' + (user?.name || 'Administrador') + '.', time: '14:09:43' },
    { id: 4, type: 'info', category: 'NETWORK', message: 'Conexão VPN estabelecida com o servidor central.', time: '14:10:00' }
  ]);

  const [newLogCategory, setNewLogCategory] = useState('SYSTEM');
  const [newLogMsg, setNewLogMsg] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [systemLoad, setSystemLoad] = useState(42);
  const [activeUsers, setActiveUsers] = useState(1);

  // Simulate dynamic dashboard changes
  useEffect(() => {
    const interval = setInterval(() => {
      setSystemLoad(prev => {
        const delta = Math.floor(Math.random() * 9) - 4; // -4 to +4
        const next = prev + delta;
        return Math.min(Math.max(next, 20), 85);
      });
      setActiveUsers(Math.floor(Math.random() * 4) + 1);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const handleAddLog = (e) => {
    e.preventDefault();
    if (!newLogMsg.trim()) return;

    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];

    const newLog = {
      id: Date.now(),
      type: newLogCategory === 'SECURITY' ? 'warning' : newLogCategory === 'ACCESS' ? 'success' : 'info',
      category: newLogCategory,
      message: newLogMsg,
      time: timeStr
    };

    setLogs(prev => [newLog, ...prev]);
    setNewLogMsg('');
  };

  const handleDeleteLog = (id) => {
    setLogs(prev => prev.filter(log => log.id !== id));
  };

  const filteredLogs = logs.filter(log =>
    log.message.toLowerCase().includes(searchFilter.toLowerCase()) ||
    log.category.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="home-dashboard animate-fade-in">
      {/* Top Navbar */}
      <header className="dashboard-header">
        <div className="header-brand">
          <FaShieldAlt className="brand-logo-icon" />
          <h1 className="brand-title">ARQUIVO <span className="highlight">X</span></h1>
        </div>
        <div className="user-profile">
          <div className="user-info">
            <span className="user-name">{user?.name || 'Agente Especial'}</span>
            <span className="user-clearance">ACESSO ALFA</span>
          </div>
          <button className="logout-btn" onClick={onLogout} title="Sair do Sistema">
            <FaSignOutAlt />
            <span>Sair</span>
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        {/* Welcome Section */}
        <section className="welcome-banner animate-fade-in-up">
          <div className="welcome-text">
            <h2>Bem-vindo à Central de Comando, {user?.name?.split(' ')[0] || 'Agente'}!</h2>
            <p>O terminal de monitoramento do arquivo confidencial está operacional. Todas as conexões são auditadas.</p>
          </div>
          <div className="system-status-indicator">
            <span className="pulse-dot"></span>
            <span>Link Seguro Ativo</span>
          </div>
        </section>

        {/* Overview Stats Widgets */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-header">
              <FaServer className="stat-icon purple" />
              <span className="stat-title">Carga do Processador</span>
            </div>
            <div className="stat-value">{systemLoad}%</div>
            <div className="stat-progress-bar">
              <div className="stat-progress-fill" style={{ width: `${systemLoad}%`, backgroundColor: systemLoad > 75 ? 'var(--error)' : 'var(--primary-color)' }}></div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <FaDatabase className="stat-icon blue" />
              <span className="stat-title">Logs Armazenados</span>
            </div>
            <div className="stat-value">{logs.length}</div>
            <span className="stat-subtitle">Sincronizado na nuvem</span>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <FaSignal className="stat-icon success" />
              <span className="stat-title">Agentes Ativos</span>
            </div>
            <div className="stat-value">{activeUsers}</div>
            <span className="stat-subtitle">Sessões SSH verificadas</span>
          </div>
        </section>

        {/* Logs and Terminal Section */}
        <div className="dashboard-grid">
          {/* Activity Console logs */}
          <section className="card-section logs-section">
            <div className="section-header">
              <div className="section-title">
                <FaTerminal className="section-icon" />
                <h3>Console de Atividades</h3>
              </div>
              <div className="search-box">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Filtrar eventos..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                />
              </div>
            </div>

            <div className="logs-container">
              {filteredLogs.length > 0 ? (
                filteredLogs.map(log => (
                  <div key={log.id} className={`log-item log-${log.type}`}>
                    <span className="log-time">{log.time}</span>
                    <span className="log-category">[{log.category}]</span>
                    <p className="log-message">{log.message}</p>
                    <button className="log-delete-btn" onClick={() => handleDeleteLog(log.id)} title="Excluir Registro">
                      <FaTrashAlt />
                    </button>
                  </div>
                ))
              ) : (
                <div className="no-logs">Nenhum evento encontrado.</div>
              )}
            </div>
          </section>

          {/* Log Creator Form */}
          <section className="card-section log-creator-section">
            <div className="section-header">
              <div className="section-title">
                <FaFolderOpen className="section-icon" />
                <h3>Registrar Ocorrência</h3>
              </div>
            </div>

            <form onSubmit={handleAddLog} className="log-form">
              <div className="form-group">
                <label className="form-label">Categoria de Entrada</label>
                <select
                  value={newLogCategory}
                  onChange={(e) => setNewLogCategory(e.target.value)}
                  className="dashboard-select"
                >
                  <option value="SYSTEM">SYSTEM (Sistema Geral)</option>
                  <option value="SECURITY">SECURITY (Alerta de Segurança)</option>
                  <option value="ACCESS">ACCESS (Log de Acesso)</option>
                  <option value="NETWORK">NETWORK (Rede e Tráfego)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Descrição do Evento</label>
                <textarea
                  placeholder="Descreva a atividade ou incidente observado..."
                  value={newLogMsg}
                  onChange={(e) => setNewLogMsg(e.target.value)}
                  className="dashboard-textarea"
                  maxLength={150}
                  required
                ></textarea>
              </div>

              <button type="submit" className="add-log-btn">
                <FaPlus />
                <span>Salvar Entrada</span>
              </button>
            </form>
          </section>
        </div>
      </main>

      <footer className="dashboard-footer">
        <p>&copy; {new Date().getFullYear()} ARQUIVO-X UFC. Protocolo de segurança ativado.</p>
      </footer>
    </div>
  );
};

export default Home;
