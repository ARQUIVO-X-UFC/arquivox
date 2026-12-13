import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export default function Drawer({ aberto, titulo, onFechar, testId, children }) {
  const painelRef = useRef(null);

  useEffect(() => {
    if (!aberto) return undefined;
    const anterior = document.activeElement;
    painelRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onFechar?.();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (anterior && typeof anterior.focus === 'function') {
        anterior.focus();
      }
    };
  }, [aberto, onFechar]);

  if (!aberto) return null;

  return createPortal(
    <div className="drawer-backdrop" onClick={onFechar}>
      <aside
        ref={painelRef}
        className="drawer-painel"
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        data-testid={testId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-cabecalho">
          <h2>{titulo}</h2>
          <button
            type="button"
            className="btn modal-fechar"
            aria-label="Fechar painel"
            title="Fechar painel"
            onClick={onFechar}
          >
            ×
          </button>
        </div>
        {children}
      </aside>
    </div>,
    document.body,
  );
}
