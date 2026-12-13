import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { get, post, put } from '../lib/api.js';
import { validarPesos } from '../domain/scoring.js';
import { useSessao } from '../state/SessaoContext.jsx';
import { usePreferencias } from '../state/PreferenciasContext.jsx';
import { useToast } from '../state/useToast.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';

const ROTULOS_PESOS = {
  B1: 'B1 — Distância (%)',
  B2: 'B2 — Selos ambientais (%)',
  B3: 'B3 — Eficiência energética (%)',
  A7: 'A7 — Logística reversa (%)',
  A1: 'A1 — Origem da produção (%)',
};

export default function Configuracoes() {
  const navigate = useNavigate();
  const { recarregarSessao } = useSessao();
  const { setW } = usePreferencias();
  const { mostrarToast } = useToast();

  const [cfg, setCfg] = useState(null);
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [modalRestaurar, setModalRestaurar] = useState(false);

  useEffect(() => {
    let ativo = true;
    Promise.all([get('/configuracoes'), get('/produtos')])
      .then(([resCfg, resProds]) => {
        if (!ativo) return;
        setCfg(resCfg.data);
        setProdutos(resProds.data);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  if (carregando || !cfg) {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Skeleton height="32px" largura="40%" />
        <Skeleton height="120px" />
      </div>
    );
  }

  const pesosValidos = validarPesos(cfg.pesos);
  const tarifa = cfg.parametrosCtp.tarifaKwh;
  const taxaPct = Math.round(cfg.parametrosCtp.taxaManutencaoAnual * 1000) / 10;
  const descarte = cfg.parametrosCtp.custoDescarteREEE;
  const fator = cfg.fatorEmissao;

  const erroTarifa = !Number.isFinite(tarifa) || tarifa < 0.1 || tarifa > 5.0 ? 'Use um valor entre 0,10 e 5,00' : '';
  const erroTaxa = !Number.isFinite(taxaPct) || taxaPct < 0 || taxaPct > 20 ? 'Use um valor entre 0 e 20%' : '';
  const erroDescarte = !Number.isFinite(descarte) || descarte < 0 || descarte > 2000 ? 'Use um valor entre 0 e 2.000' : '';
  const erroFator = !Number.isFinite(fator) || fator < 0 || fator > 1 ? 'Use um valor entre 0 e 1' : '';
  const erroVida = Object.values(cfg.vidaUtil).some((v) => !Number.isFinite(v) || v < 1 || v > 15);

  const formularioValido = pesosValidos && !erroTarifa && !erroTaxa && !erroDescarte && !erroFator && !erroVida;

  const handleSalvar = async (e) => {
    e.preventDefault();
    if (!formularioValido) return;
    try {
      const { data } = await put('/configuracoes', cfg);
      setCfg(data);
      setW(data.wPadrao);
      mostrarToast({ mensagem: 'Configurações salvas.' });
    } catch (err) {
      mostrarToast({ mensagem: err?.mensagem || 'Erro ao salvar configurações.' });
    }
  };

  const handleRestaurar = async () => {
    await post('/demo/restaurar');
    setModalRestaurar(false);
    await recarregarSessao();
    navigate('/login');
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1>Configurações</h1>
          <p className="page-subtitulo">Pesos do Índice de Sustentabilidade, parâmetros do CTP e vida útil</p>
        </div>
        <Button variant="danger" data-testid="config-restaurar" onClick={() => setModalRestaurar(true)}>
          Restaurar dados iniciais
        </Button>
      </header>

      <form onSubmit={handleSalvar} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <section className="card">
          <h2 style={{ fontSize: '1.125rem' }}>Pesos do Índice de Sustentabilidade (IS) e peso padrão</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            {Object.entries(ROTULOS_PESOS).map(([k, rotulo]) => (
              <div className="campo-grupo" key={k}>
                <label htmlFor={`peso-${k}`}>{rotulo}</label>
                <input
                  id={`peso-${k}`}
                  type="number"
                  step="1"
                  min="0"
                  max="100"
                  className="input"
                  value={Math.round(cfg.pesos[k] * 100)}
                  onChange={(e) => {
                    const pct = Number(e.target.value);
                    setCfg((prev) => ({
                      ...prev,
                      pesos: { ...prev.pesos, [k]: pct / 100 },
                    }));
                  }}
                />
              </div>
            ))}
          </div>
          {!pesosValidos && (
            <p className="texto-erro" role="alert">
              Os pesos precisam somar 100%
            </p>
          )}

          <div className="campo-grupo" style={{ maxWidth: '240px', marginTop: '8px' }}>
            <label htmlFor="w-padrao">Peso padrão de custo (w, 0 a 1)</label>
            <input
              id="w-padrao"
              type="number"
              step="0.1"
              min="0"
              max="1"
              className="input"
              value={cfg.wPadrao}
              onChange={(e) => setCfg((prev) => ({ ...prev, wPadrao: Number(e.target.value) }))}
            />
          </div>
        </section>

        <section className="card">
          <h2 style={{ fontSize: '1.125rem' }}>Parâmetros do Custo Total da Posse (CTP) e emissões</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div className="campo-grupo">
              <label htmlFor="cfg-tarifa">Tarifa de energia (R$/kWh)</label>
              <input
                id="cfg-tarifa"
                type="number"
                step="0.01"
                className="input"
                value={tarifa}
                onChange={(e) =>
                  setCfg((prev) => ({
                    ...prev,
                    parametrosCtp: { ...prev.parametrosCtp, tarifaKwh: Number(e.target.value) },
                  }))
                }
              />
              {erroTarifa && <span className="texto-erro">{erroTarifa}</span>}
            </div>

            <div className="campo-grupo">
              <label htmlFor="cfg-taxa">Taxa de manutenção anual (%)</label>
              <input
                id="cfg-taxa"
                type="number"
                step="0.5"
                className="input"
                value={taxaPct}
                onChange={(e) =>
                  setCfg((prev) => ({
                    ...prev,
                    parametrosCtp: { ...prev.parametrosCtp, taxaManutencaoAnual: Number(e.target.value) / 100 },
                  }))
                }
              />
              {erroTaxa && <span className="texto-erro">{erroTaxa}</span>}
            </div>

            <div className="campo-grupo">
              <label htmlFor="cfg-descarte">Descarte de REEE (R$/un.)</label>
              <input
                id="cfg-descarte"
                type="number"
                step="1"
                className="input"
                value={descarte}
                onChange={(e) =>
                  setCfg((prev) => ({
                    ...prev,
                    parametrosCtp: { ...prev.parametrosCtp, custoDescarteREEE: Number(e.target.value) },
                  }))
                }
              />
              {erroDescarte && <span className="texto-erro">{erroDescarte}</span>}
            </div>

            <div className="campo-grupo">
              <label htmlFor="cfg-fator">Fator de emissão (kg CO2e/t·km)</label>
              <input
                id="cfg-fator"
                type="number"
                step="0.01"
                className="input"
                value={fator}
                onChange={(e) => setCfg((prev) => ({ ...prev, fatorEmissao: Number(e.target.value) }))}
              />
              {erroFator && <span className="texto-erro">{erroFator}</span>}
            </div>
          </div>
        </section>

        <section className="card">
          <h2 style={{ fontSize: '1.125rem' }}>Vida útil por produto (1 a 15 anos)</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
            {produtos.map((p) => (
              <div className="campo-grupo" key={p.id}>
                <label htmlFor={`vu-${p.id}`}>{p.nome}</label>
                <input
                  id={`vu-${p.id}`}
                  type="number"
                  min="1"
                  max="15"
                  className="input"
                  value={cfg.vidaUtil[p.id] ?? p.vidaUtilAnos}
                  onChange={(e) =>
                    setCfg((prev) => ({
                      ...prev,
                      vidaUtil: { ...prev.vidaUtil, [p.id]: Number(e.target.value) },
                    }))
                  }
                />
              </div>
            ))}
          </div>
        </section>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button type="submit" disabled={!formularioValido}>
            Salvar configurações
          </Button>
        </div>
      </form>

      <Modal aberto={modalRestaurar} titulo="Restaurar dados iniciais" onFechar={() => setModalRestaurar(false)}>
        <p>Esta ação apaga todos os levantamentos criados e restaura os dados iniciais, encerrando a sessão atual.</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <Button variant="secondary" onClick={() => setModalRestaurar(false)}>
            Cancelar
          </Button>
          <Button variant="danger" data-testid="modal-confirmar" onClick={handleRestaurar}>
            Confirmar restauração
          </Button>
        </div>
      </Modal>
    </div>
  );
}
