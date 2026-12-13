import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router';
import Sidebar from './Sidebar.jsx';

export default function Layout() {
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.key === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        navigate('/levantamentos/novo');
      } else if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const busca = document.querySelector('[data-atalho-busca="true"]');
        if (busca) {
          e.preventDefault();
          busca.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-conteudo">
        <Outlet />
      </main>
    </div>
  );
}
