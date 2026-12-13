import { NavLink, useNavigate } from 'react-router';
import { useState } from 'react';
import {
  FiList,
  FiPlusCircle,
  FiBarChart2,
  FiTruck,
  FiSettings,
  FiLogOut,
  FiHelpCircle,
} from 'react-icons/fi';
import { useSessao } from '../../state/SessaoContext.jsx';
import Modal from '../ui/Modal.jsx';

export default function Sidebar() {
  const { usuario, sair } = useSessao();
  const navigate = useNavigate();
  const [sobreAberto, setSobreAberto] = useState(false);

  const handleSair = async () => {
    await sair();
    navigate('/login');
  };

  return (
    <aside className="sidebar" aria-label="Navegação principal">
      <div className="sidebar-logo">
        <div className="sidebar-logo-marca" aria-hidden="true">AX</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>Arquivo X</div>
          <div style={{ fontSize: '0.75rem', opacity: 0.85 }}>PLS UFC · Eixo 3</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <NavLink
          to="/levantamentos"
          end
          data-testid="nav-levantamentos"
          className={({ isActive }) => `sidebar-link ${isActive ? 'ativo' : ''}`}
        >
          <FiList aria-hidden="true" />
          <span>Levantamentos</span>
        </NavLink>
        <NavLink
          to="/levantamentos/novo"
          data-testid="nav-novo"
          className={({ isActive }) => `sidebar-link ${isActive ? 'ativo' : ''}`}
        >
          <FiPlusCircle aria-hidden="true" />
          <span>Novo levantamento</span>
        </NavLink>
        <NavLink
          to="/painel"
          data-testid="nav-painel"
          className={({ isActive }) => `sidebar-link ${isActive ? 'ativo' : ''}`}
        >
          <FiBarChart2 aria-hidden="true" />
          <span>Painel do PLS</span>
        </NavLink>
        <NavLink
          to="/fornecedores"
          data-testid="nav-fornecedores"
          className={({ isActive }) => `sidebar-link ${isActive ? 'ativo' : ''}`}
        >
          <FiTruck aria-hidden="true" />
          <span>Fornecedores</span>
        </NavLink>
        <NavLink
          to="/configuracoes"
          data-testid="nav-configuracoes"
          className={({ isActive }) => `sidebar-link ${isActive ? 'ativo' : ''}`}
        >
          <FiSettings aria-hidden="true" />
          <span>Configurações</span>
        </NavLink>
      </nav>

      <div className="sidebar-rodape">
        <button
          type="button"
          className="btn btn-ghost"
          style={{ justifyContent: 'flex-start', padding: '6px 8px', color: '#e2e8f0' }}
          onClick={() => setSobreAberto(true)}
        >
          <FiHelpCircle aria-hidden="true" />
          <span>Sobre os critérios</span>
        </button>
        <div data-testid="usuario-nome" style={{ fontWeight: 600, padding: '4px 8px' }}>
          {usuario?.nome}
        </div>
        <button
          type="button"
          data-testid="nav-sair"
          className="btn btn-ghost"
          style={{ justifyContent: 'flex-start', padding: '8px', color: '#ffffff' }}
          onClick={handleSair}
        >
          <FiLogOut aria-hidden="true" />
          <span>Sair</span>
        </button>
      </div>

      <Modal aberto={sobreAberto} titulo="Sobre os critérios do Eixo 3 (PLS UFC)" onFechar={() => setSobreAberto(false)}>
        <p>
          O Índice de Sustentabilidade (IS, 0 a 100) combina cinco critérios por oferta:
          <strong> B1</strong> Distância até o campus (25%), <strong>B2</strong> Selos EPEAT/ENERGY STAR (20%),
          <strong> B3</strong> Eficiência energética (20%), <strong>A7</strong> Logística reversa (20%) e
          <strong> A1</strong> Origem da produção (15%).
        </p>
        <p>
          O Custo Total da Posse (CTP) soma aquisição (CA), energia em operação (CO),
          manutenção pós-garantia (CM) e descarte de REEE (CD).
        </p>
      </Modal>
    </aside>
  );
}
