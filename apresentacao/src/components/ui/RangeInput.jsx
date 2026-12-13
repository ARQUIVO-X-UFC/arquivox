export default function RangeInput({ id, label, min = 0, max = 1, step = 0.1, value, onChange, testId }) {
  const pctCusto = Math.round(value * 100);
  const pctSust = 100 - pctCusto;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <label htmlFor={id} style={{ fontWeight: 600 }}>
          {label}
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 260px', maxWidth: '420px' }}>
          <span style={{ fontSize: '0.8125rem', color: 'var(--cor-sucesso)', fontWeight: 600 }}>
            Sustentabilidade
          </span>
          <input
            id={id}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            data-testid={testId}
            style={{ flex: 1 }}
            onChange={(e) => onChange(Number(e.target.value))}
          />
          <span style={{ fontSize: '0.8125rem', color: 'var(--cor-primaria)', fontWeight: 600 }}>
            Custo
          </span>
        </div>
        <span className="badge badge-info">
          {`${pctCusto}% custo · ${pctSust}% sustentabilidade`}
        </span>
      </div>
      <span className="texto-secundario" style={{ fontSize: '0.8125rem' }}>
        Mova para a direita para priorizar menor Custo Total da Posse; mova para a esquerda para priorizar sustentabilidade (IS).
      </span>
    </div>
  );
}
