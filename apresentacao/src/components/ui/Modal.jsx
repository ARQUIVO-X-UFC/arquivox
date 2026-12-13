import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export default function Modal({ aberto, titulo, onFechar, children }) {
  const caixaRef = useRef(null);

  useEffect(() => {
    if (!aberto) return undefined;

    const anterior = document.activeElement;
    const caixa = caixaRef.current;
    const focaveis = caixa?.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (focaveis && focaveis.length > 0) {
      focaveis[0].focus();
    } else {
      caixa?.focus();
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onFechar?.();
        return;
      }
      if (e.key === 'Tab' && focaveis && focaveis.length > 0) {
        const lista = Array.from(focaveis);
        const primeiro = lista[0];
        const ultimo = lista[lista.length - 1];
        if (e.shiftKey && document.activeElement === primeiro) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primeiro.focus();
        }
      }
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
    <div className="overlay-backdrop" onClick={onFechar}>
      <div
        ref={caixaRef}
        className="modal-caixa"
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-cabecalho">
          <h2>{titulo}</h2>
          <button
            type="button"
            className="btn modal-fechar"
            aria-label="Fechar"
            title="Fechar"
            onClick={onFechar}
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
