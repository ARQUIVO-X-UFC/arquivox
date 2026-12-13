import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { FiInfo } from 'react-icons/fi';
import { put } from '../lib/api.js';
import { useLevantamento } from '../state/useLevantamento.js';
import { usePreferencias } from '../state/PreferenciasContext.jsx';
import { useToast } from '../state/useToast.jsx';
import { formatarMoeda, formatarNumero } from '../domain/format.js';
import Button from '../components/ui/Button.jsx';
import SeloIS from '../components/ui/SeloIS.jsx';
import RangeInput from '../components/ui/RangeInput.jsx';
import Drawer from '../components/ui/Drawer.jsx';
import Modal from '../components/ui/Modal.jsx';
import Tooltip from '../components/ui/Tooltip.jsx';
import NaoInformado from '../components/ui/NaoInformado.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import NaoEncontrada from './NaoEncontrada.jsx';

const ROTULOS_CRITERIOS = {
  B1: 'Distância até o campus (B1)',
  B2: 'Selos ambientais (B2)',
  B3: 'Eficiência energética (B3)',
  A7: 'Logística reversa (A7)',
  A1: 'Origem da produção (A1)',
};

const ROTULOS_ORIGEM = {
  CE: 'Ceará (CE)',
  NE: 'Nordeste (NE)',
  BR: 'Brasil (BR)',
  EXT: 'Exterior (EXT)',
};

function descreverValorCriterio(oferta, criterio) {
  if (criterio === 'B1') return `${oferta.distanciaKm} km até o Campus Quixadá`;
  if (criterio === 'B2') {
    if (!oferta.selos) return null;
    const partes = [];
    if (oferta.selos.epeat) partes.push(`EPEAT ${oferta.selos.epeat}`);
    if (oferta.selos.energyStar) partes.push('ENERGY STAR');
    return partes.length > 0 ? partes.join(' + ') : 'Nenhum selo';
  }
  if (criterio === 'B3') return oferta.kwhAno != null ? `${oferta.kwhAno} kWh/ano (consumo estimado)` : null;
  if (criterio === 'A7') {
    return oferta.logisticaReversa === true
      ? 'Sim — possui logística reversa de REEE'
      : oferta.logisticaReversa === false
        ? 'Não — sem logística reversa declarada'
        : null;
  }
  if (criterio === 'A1') return oferta.origem ? (ROTULOS_ORIGEM[oferta.origem] ?? oferta.origem) : null;
  return null;
}

export default function ItemOfertas() {
  const { id, itemId } = useParams();
  const { w, setW } = usePreferencias();
  const { levantamento, carregando, erro, recarregar } = useLevantamento(id);
  const { mostrarToast } = useToast();

  const [soComSelo, setSoComSelo] = useState(false);
  const [soReversa, setSoReversa] = useState(false);
  const [distMax, setDistMax] = useState('');
  const [isMin, setIsMin] = useState('');

  const [detalhe, setDetalhe] = useState(null);
  const [modalOferta, setModalOferta] = useState(null);
  const [justificativa, setJustificativa] = useState('');
  const [salvando, setSalvando] = useState(false);

  if (carregando) {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Skeleton height="32px" largura="45%" />
        <Skeleton height="24px" />
        <Skeleton height="24px" />
      </div>
    );
  }

  const item = levantamento?.itens?.find((i) => i.id === itemId);
  if (erro?.status === 404 || !levantamento || !item) {
    return <NaoEncontrada />;
  }

  const ofertas = (item.ofertasAvaliadas ?? []).slice(0, 6);
  const ofertasFiltradas = ofertas.filter((of) => {
    if (soComSelo && !(of.selos?.epeat || of.selos?.energyStar)) return false;
    if (soReversa && of.logisticaReversa !== true) return false;
    if (distMax !== '' && (of.distanciaKm ?? Infinity) > Number(distMax)) return false;
    if (isMin !== '' && of.is.valor < Number(isMin)) return false;
    return true;
  });

  const gravarEscolha = async (oferta, just) => {
    setSalvando(true);
    try {
      await put(`/levantamentos/${id}/itens/${itemId}/escolha`, {
        ofertaId: oferta.id,
        justificativa: just,
        w,
      });
      await recarregar();
      setModalOferta(null);
      setJustificativa('');
      mostrarToast({ mensagem: `Oferta de ${oferta.fornecedorNome} escolhida.` });
    } catch (err) {
      mostrarToast({ mensagem: err?.mensagem || 'Não foi possível registrar a escolha.' });
    } finally {
      setSalvando(false);
    }
  };

  const iniciarEscolha = (oferta) => {
    if (oferta.posicao === 1) {
      gravarEscolha(oferta, null);
    } else {
      setJustificativa('');
      setModalOferta(oferta);
    }
  };

  const justValida = justificativa.trim().length >= 10 && justificativa.trim().length <= 500;

  return (
    <div>
      <header className="page-header">
        <div>
          <div style={{ marginBottom: '6px' }}>
            <Link to={`/levantamentos/${id}`}>← Voltar para {levantamento.nome}</Link>
          </div>
          <h1 style={{ margin: 0 }}>{item.nome}</h1>
          <p className="page-subtitulo">
            Quantidade: {item.quantidade}
            {item.catmat ? ` · CATMAT ${item.catmat}` : ''}
            {item.caracteristica ? ` · ${item.caracteristica}` : ''}
          </p>
        </div>

        {item.produtoId && (
          <Link to={`/categorias/${item.produtoId}`} className="btn btn-secondary">
            Ficha da categoria (Quadro 4)
          </Link>
        )}
      </header>

      <section className="card" style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <RangeInput
          id="peso-custo-item"
          label="Prioridade"
          value={w}
          onChange={setW}
          testId="peso-custo"
        />

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input type="checkbox" checked={soComSelo} onChange={(e) => setSoComSelo(e.target.checked)} />
            <span>Só com selo</span>
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input type="checkbox" checked={soReversa} onChange={(e) => setSoReversa(e.target.checked)} />
            <span>Só com logística reversa</span>
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span>Distância máx. (km):</span>
            <input
              type="number"
              className="input"
              style={{ width: '100px', padding: '6px 8px' }}
              value={distMax}
              onChange={(e) => setDistMax(e.target.value)}
            />
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span>IS mínimo:</span>
            <input
              type="number"
              className="input"
              style={{ width: '90px', padding: '6px 8px' }}
              value={isMin}
              onChange={(e) => setIsMin(e.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="card tabela-wrap" style={{ padding: 0 }}>
        <table className="tabela">
          <thead>
            <tr>
              <th>Pos.</th>
              <th>Fornecedor / Modelo</th>
              <th>Preço</th>
              <th>CTP</th>
              <th>IS</th>
              <th>Selo</th>
              <th>Nota final</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            {ofertasFiltradas.map((of) => {
              const escolhida = item.escolha?.ofertaId === of.id;
              return (
                <tr
                  key={of.id}
                  data-testid="oferta-linha"
                  data-oferta-id={of.id}
                  data-posicao={of.posicao}
                  data-escolhida={escolhida ? 'true' : 'false'}
                >
                  <td style={{ fontWeight: 700 }}>{of.posicao}º</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ padding: 0, textAlign: 'left', color: 'var(--cor-primaria)', textDecoration: 'underline' }}
                      data-testid="oferta-fornecedor"
                      onClick={() => setDetalhe(of)}
                    >
                      {of.fornecedorNome}
                    </button>
                    <div className="texto-secundario" style={{ fontSize: '0.875rem' }}>
                      {of.modelo} · {of.fornecedorCidade}/{of.fornecedorUf} ({of.distanciaKm} km)
                    </div>
                  </td>
                  <td>{formatarMoeda(of.preco)}</td>
                  <td data-testid="oferta-ctp">{formatarMoeda(of.ctp.total)}</td>
                  <td data-testid="oferta-is">{formatarNumero(of.is.valor, 1)}</td>
                  <td>
                    <SeloIS selo={of.selo} data-testid="oferta-selo" />
                  </td>
                  <td style={{ fontWeight: 600 }}>{formatarNumero(of.notaFinal, 1)}</td>
                  <td>
                    <Button
                      variant={escolhida ? 'primary' : 'secondary'}
                      data-testid="oferta-escolher"
                      disabled={salvando}
                      onClick={() => iniciarEscolha(of)}
                    >
                      {escolhida ? 'Escolhida' : 'Escolher'}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <Drawer
        aberto={Boolean(detalhe)}
        titulo={detalhe ? `${detalhe.fornecedorNome} — ${detalhe.modelo}` : ''}
        testId="oferta-detalhe"
        onFechar={() => setDetalhe(null)}
      >
        {detalhe && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '8px' }}>Decomposição do CTP</h3>
              <table className="tabela">
                <tbody>
                  <tr><td>Aquisição (CA)</td><td style={{ textAlign: 'right' }}>{formatarMoeda(detalhe.ctp.ca)}</td></tr>
                  <tr><td>Operação — energia (CO)</td><td style={{ textAlign: 'right' }}>{formatarMoeda(detalhe.ctp.co)}</td></tr>
                  <tr><td>Manutenção pós-garantia (CM)</td><td style={{ textAlign: 'right' }}>{formatarMoeda(detalhe.ctp.cm)}</td></tr>
                  <tr><td>Descarte de REEE (CD)</td><td style={{ textAlign: 'right' }}>{formatarMoeda(detalhe.ctp.cd)}</td></tr>
                  <tr style={{ fontWeight: 700 }}>
                    <td>Total (CTP)</td>
                    <td style={{ textAlign: 'right' }}>{formatarMoeda(detalhe.ctp.total)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '12px' }}>Critérios de sustentabilidade</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {['B1', 'B2', 'B3', 'A7', 'A1'].map((c) => {
                  const nota = detalhe.notas[c];
                  const textoValor = descreverValorCriterio(detalhe, c);
                  const fonte =
                    c === 'B1'
                      ? `Distância rodoviária até Quixadá (${detalhe.fornecedorCidade}/${detalhe.fornecedorUf})`
                      : detalhe.fontes?.[c];
                  return (
                    <div key={c} className="criterio-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{ROTULOS_CRITERIOS[c]}</span>
                        {nota !== null && (
                          <span className="badge badge-info" style={{ flexShrink: 0 }}>
                            {`Nota ${formatarNumero(nota, 1)}`}
                          </span>
                        )}
                      </div>
                      {nota === null ? (
                        <NaoInformado criterio={c} />
                      ) : (
                        <>
                          <div
                            data-testid="criterio-valor"
                            data-criterio={c}
                            data-informado="true"
                            style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}
                          >
                            <span style={{ flex: '1 1 200px', minWidth: 0, overflowWrap: 'break-word' }}>
                              {textoValor}
                            </span>
                            {fonte && (
                              <Tooltip texto={fonte}>
                                <button
                                  type="button"
                                  className="btn btn-ghost"
                                  style={{ padding: '4px 6px', flexShrink: 0 }}
                                  aria-label={`Fonte de ${c}`}
                                >
                                  <FiInfo aria-hidden="true" />
                                </button>
                              </Tooltip>
                            )}
                          </div>
                          {fonte && (
                            <p
                              className="texto-secundario"
                              style={{ margin: 0, fontSize: '0.8125rem', lineHeight: 1.4, overflowWrap: 'break-word' }}
                            >
                              <strong>Fonte:</strong> {fonte}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        aberto={Boolean(modalOferta)}
        titulo="Justificativa da escolha"
        onFechar={() => setModalOferta(null)}
      >
        {modalOferta && (
          <div>
            <p>
              A oferta de <strong>{modalOferta.fornecedorNome}</strong> está na{' '}
              <strong>{modalOferta.posicao}ª posição</strong> com o peso atual. Informe a justificativa
              técnica para o ETP (10 a 500 caracteres).
            </p>
            <div className="campo-grupo">
              <label htmlFor="justificativa-campo">Justificativa</label>
              <textarea
                id="justificativa-campo"
                className="textarea"
                rows={4}
                data-testid="justificativa-campo"
                value={justificativa}
                onChange={(e) => setJustificativa(e.target.value)}
                maxLength={500}
              />
              <span className="texto-secundario" style={{ fontSize: '0.8125rem' }}>
                {justificativa.trim().length} / 500 caracteres (mínimo 10)
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <Button variant="secondary" onClick={() => setModalOferta(null)}>
                Cancelar
              </Button>
              <Button
                data-testid="justificativa-confirmar"
                disabled={!justValida || salvando}
                onClick={() => gravarEscolha(modalOferta, justificativa.trim())}
              >
                Confirmar escolha
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
