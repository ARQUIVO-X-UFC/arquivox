import { useCallback, useEffect, useState } from 'react';
import { get } from '../lib/api.js';
import { processadorEventos } from '../mock/processor.js';
import { usePreferencias } from './PreferenciasContext.jsx';

export function useLevantamento(id) {
  const { w } = usePreferencias();
  const [levantamento, setLevantamento] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const recarregar = useCallback(async () => {
    if (!id) return;
    try {
      const { data } = await get(`/levantamentos/${id}?w=${w}`);
      setLevantamento(data);
      setErro(null);
    } catch (err) {
      setErro(err);
    } finally {
      setCarregando(false);
    }
  }, [id, w]);

  useEffect(() => {
    let ativo = true;
    get(`/levantamentos/${id}?w=${w}`)
      .then(({ data }) => {
        if (ativo) {
          setLevantamento(data);
          setErro(null);
        }
      })
      .catch((err) => {
        if (ativo) setErro(err);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    const onAtualizacao = (e) => {
      if (e.detail?.levantamentoId === id) {
        recarregar();
      }
    };
    processadorEventos.addEventListener('atualizacao', onAtualizacao);
    return () => {
      ativo = false;
      processadorEventos.removeEventListener('atualizacao', onAtualizacao);
    };
  }, [id, w, recarregar]);

  return { levantamento, carregando, erro, recarregar };
}
