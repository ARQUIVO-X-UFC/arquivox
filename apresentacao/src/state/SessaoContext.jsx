import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { get, post, del } from '../lib/api.js';
import { carregarEstado } from '../mock/db.js';
import { processadorEventos, processadorGlobal } from '../mock/processor.js';
import { useToast } from './useToast.jsx';

const SessaoContext = createContext(null);

export function SessaoProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const { mostrarToast } = useToast();

  useEffect(() => {
    let ativo = true;
    const { restaurado, erroPersistencia } = carregarEstado();
    if (restaurado) {
      mostrarToast({ mensagem: 'Os dados de demonstração foram restaurados.' });
    }
    if (erroPersistencia) {
      mostrarToast({ mensagem: 'Não foi possível salvar. As alterações valem só até fechar a aba.' });
    }

    get('/sessao')
      .then(({ data }) => {
        if (!ativo) return;
        setUsuario(data.usuario);
        processadorGlobal.iniciar();
      })
      .catch(() => {
        if (!ativo) return;
        setUsuario(null);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    const onConcluido = () => {
      mostrarToast({ mensagem: 'Levantamento concluído' });
    };
    processadorEventos.addEventListener('concluido', onConcluido);

    return () => {
      ativo = false;
      processadorEventos.removeEventListener('concluido', onConcluido);
    };
  }, [mostrarToast]);

  const entrar = useCallback(async (email, senha) => {
    const { data } = await post('/sessao', { email, senha });
    setUsuario(data.usuario);
    processadorGlobal.iniciar();
    return data.usuario;
  }, []);

  const sair = useCallback(async () => {
    processadorGlobal.parar();
    await del('/sessao');
    setUsuario(null);
  }, []);

  const cadastrar = useCallback(async (dados) => {
    const { data } = await post('/usuarios', dados);
    return data.usuario;
  }, []);

  const recarregarSessao = useCallback(async () => {
    try {
      const { data } = await get('/sessao');
      setUsuario(data.usuario);
    } catch {
      setUsuario(null);
    }
  }, []);

  return (
    <SessaoContext.Provider value={{ usuario, carregando, entrar, sair, cadastrar, recarregarSessao }}>
      {children}
    </SessaoContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSessao() {
  return useContext(SessaoContext);
}
