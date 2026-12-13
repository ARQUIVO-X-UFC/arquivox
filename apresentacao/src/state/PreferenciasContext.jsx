import { createContext, useContext, useEffect, useState } from 'react';
import { W_PADRAO } from '../domain/scoring.js';
import { get } from '../lib/api.js';
import { useSessao } from './SessaoContext.jsx';

const PreferenciasContext = createContext(null);

export function PreferenciasProvider({ children }) {
  const [w, setW] = useState(W_PADRAO);
  const { usuario } = useSessao();

  useEffect(() => {
    if (!usuario) return;
    get('/configuracoes')
      .then(({ data }) => {
        if (typeof data?.wPadrao === 'number') {
          setW(data.wPadrao);
        }
      })
      .catch(() => {});
  }, [usuario]);

  return (
    <PreferenciasContext.Provider value={{ w, setW }}>
      {children}
    </PreferenciasContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePreferencias() {
  return useContext(PreferenciasContext);
}
