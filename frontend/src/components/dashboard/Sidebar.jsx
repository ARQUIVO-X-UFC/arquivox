import { 
  FaUpload, 
  FaChartPie, 
  FaBuilding, 
  FaFileAlt, 
  FaCog 
} from 'react-icons/fa';
import './Sidebar.css';

const Sidebar = ({ user, onLogout, activeTab, onTabChange }) => {
  const menuItems = [
    { id: 'import', label: 'Importar planilha', icon: <FaUpload /> },
    { id: 'analytics', label: 'Análises', icon: <FaChartPie /> },
    { id: 'suppliers', label: 'Fornecedores filiados', icon: <FaBuilding /> },
    { id: 'reports', label: 'Relatórios', icon: <FaFileAlt /> },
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
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => onTabChange(item.id)}
          >
            <span className="menu-icon">{item.icon}</span>
            <span className="menu-label">{item.label}</span>
          </button>
        ))}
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
