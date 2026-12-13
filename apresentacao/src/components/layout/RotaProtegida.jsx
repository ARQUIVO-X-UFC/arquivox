import { Navigate, Outlet } from 'react-router';
import { useSessao } from '../../state/SessaoContext.jsx';

export default function RotaProtegida() {
  const { usuario, carregando } = useSessao();

  if (carregando) {
    return (
      <div style={{ padding: '48px', textAlign: 'center' }}>
        <p>Carregando sessão...</p>
      </div>
    );
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
