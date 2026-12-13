export default function Stepper({ passos, passoAtual, onSelecionar }) {
  return (
    <nav aria-label="Passos" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '24px' }}>
      {passos.map((p) => {
        const ativo = p.id === passoAtual;
        return (
          <button
            key={p.id}
            type="button"
            className={`btn ${ativo ? 'btn-primary' : 'btn-secondary'}`}
            data-testid={p.testId}
            aria-current={ativo ? 'step' : undefined}
            onClick={() => onSelecionar(p.id)}
          >
            {p.rotulo}
          </button>
        );
      })}
    </nav>
  );
}
