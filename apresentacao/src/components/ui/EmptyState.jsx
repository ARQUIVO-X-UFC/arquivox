export default function EmptyState({ titulo, descricao, acao }) {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
      <h2 style={{ fontSize: '1.125rem', marginBottom: '8px' }}>{titulo}</h2>
      {descricao && <p className="texto-secundario" style={{ marginBottom: '16px' }}>{descricao}</p>}
      {acao}
    </div>
  );
}
