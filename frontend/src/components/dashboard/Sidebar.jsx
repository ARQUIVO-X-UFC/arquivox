import { 
  FaUpload, 
  FaChartPie, 
  FaBuilding, 
  FaFileAlt, 
  FaCog 
} from 'react-icons/fa';
import './Sidebar.css';

const Sidebar = ({ user, onLogout, activeTab, onTabChange }) => {
  const mainItems = [
    { id: 'list', label: 'Meus Levantamentos', icon: <FaFileAlt /> },
    { id: 'import', label: 'Novo Levantamento', icon: <FaUpload /> },
    { id: 'analytics', label: 'Análises', icon: <FaChartPie /> },
  ];

  const systemItems = [
    { id: 'suppliers', label: 'Fornecedores filiados', icon: <FaBuilding /> },
    { id: 'settings', label: 'Configurações', icon: <FaCog /> }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">AX</div>
        <div className="brand-info">
          <span className="brand-name">ARQUIVO X</span>
          <span className="brand-subtitle">INTELIGÊNCIA EM DADOS</span>
        </div>
      </div>

      <nav className="sidebar-menu">
        <div className="sidebar-section">
          <span className="section-title">PRINCIPAL</span>
          {mainItems.map((item) => (
            <button
              key={item.id}
              className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => onTabChange(item.id)}
            >
              <span className="menu-icon">{item.icon}</span>
              <span className="menu-label">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-section">
          <span className="section-title">SISTEMA</span>
          {systemItems.map((item) => (
            <button
              key={item.id}
              className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => onTabChange(item.id)}
            >
              <span className="menu-icon">{item.icon}</span>
              <span className="menu-label">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <div className="sidebar-footer">
        <div className="user-profile-info">
          <span className="user-role">Agente</span>
          <span className="user-name">{user?.name || 'teste'}</span>
          <span className="user-email">{user?.email || 'teste@ufc.br'}</span>
        </div>
        <button className="sidebar-logout-btn" onClick={onLogout}>
          Sair
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
