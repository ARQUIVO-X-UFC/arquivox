import { Link } from 'react-router';

export default function NaoEncontrada() {
  return (
    <div className="card" style={{ maxWidth: '520px', margin: '48px auto', textAlign: 'center' }}>
      <h1>Página não encontrada</h1>
      <p className="texto-secundario">O endereço informado não existe ou o registro não foi localizado.</p>
      <Link to="/levantamentos" className="btn btn-primary">
        Voltar para levantamentos
      </Link>
    </div>
  );
}
