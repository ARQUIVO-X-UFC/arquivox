import { createContext, useCallback, useContext, useState } from 'react';
import Toast from '../components/ui/Toast.jsx';

const ToastContext = createContext(null);

let proximoId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const fechar = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const mostrarToast = useCallback(
    ({ mensagem, acaoLabel, onAcao, acaoTestId, duracao = 5000 }) => {
      const id = proximoId++;
      setToasts((prev) => [...prev, { id, mensagem, acaoLabel, onAcao, acaoTestId }]);
      if (duracao > 0) {
        setTimeout(() => fechar(id), duracao);
      }
      return id;
    },
    [fechar],
  );

  return (
    <ToastContext.Provider value={{ mostrarToast, fechar }}>
      {children}
      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <Toast
            key={t.id}
            mensagem={t.mensagem}
            acaoLabel={t.acaoLabel}
            acaoTestId={t.acaoTestId}
            onAcao={
              t.onAcao
                ? () => {
                    t.onAcao();
                    fechar(t.id);
                  }
                : undefined
            }
            onFechar={() => fechar(t.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  return useContext(ToastContext);
}
