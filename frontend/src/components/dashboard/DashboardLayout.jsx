import { useState } from 'react';
import Sidebar from './Sidebar';
import './DashboardLayout.css';

import { FaUserCircle } from 'react-icons/fa';

const DashboardLayout = ({ user, onLogout, children, activeTab, onTabChange }) => {
  const getTabLabel = (tab) => {
    switch (tab) {
      case 'list': return 'Meus Levantamentos';
      case 'import': return 'Novo Levantamento';
      case 'details': return 'Detalhes do Processamento';
      case 'analytics': return 'Análises';
      case 'suppliers': return 'Fornecedores filiados';
      case 'reports': return 'Relatórios';
      case 'settings': return 'Configurações';
      default: return 'Início';
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar 
        user={user} 
        onLogout={onLogout} 
        activeTab={activeTab} 
        onTabChange={onTabChange} 
      />
      <div className="dashboard-main-area">
        <header className="dashboard-topbar">
          <div className="topbar-breadcrumb">
            <span>Início</span>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-current">{getTabLabel(activeTab)}</span>
          </div>
          <div className="topbar-user">
            <div className="topbar-user-info">
              <span className="topbar-user-name">{user?.name || 'Servidor'}</span>
              <span className="topbar-user-role">Administrador</span>
            </div>
            <FaUserCircle className="topbar-avatar" />
          </div>
        </header>
        <main className="dashboard-main-content">
          <div className="content-container">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
