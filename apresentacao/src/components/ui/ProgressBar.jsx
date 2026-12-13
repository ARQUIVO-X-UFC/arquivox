export default function ProgressBar({ atual, total, label }) {
  const pct = total > 0 ? Math.min(100, Math.round((atual / total) * 100)) : 0;
  return (
    <div>
      <div
        className="progress-barra"
        role="progressbar"
        aria-valuenow={atual}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={label ?? 'Progresso'}
      >
        <div className="progress-preenchimento" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
