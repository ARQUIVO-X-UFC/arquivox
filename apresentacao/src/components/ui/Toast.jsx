export default function Toast({ mensagem, acaoLabel, onAcao, acaoTestId, onFechar }) {
  return (
    <div className="toast" role="status" aria-live="polite">
      <span>{mensagem}</span>
      {acaoLabel && onAcao && (
        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: '4px 10px', fontSize: '0.875rem' }}
          data-testid={acaoTestId}
          onClick={onAcao}
        >
          {acaoLabel}
        </button>
      )}
      {onFechar && (
        <button
          type="button"
          className="btn btn-ghost"
          style={{
            minWidth: '34px',
            minHeight: '34px',
            padding: 0,
            fontSize: '1.35rem',
            lineHeight: 1,
            color: '#ffffff',
          }}
          aria-label="Fechar notificação"
          title="Fechar notificação"
          onClick={onFechar}
        >
          ×
        </button>
      )}
    </div>
  );
}
