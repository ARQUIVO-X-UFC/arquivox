import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { get } from '../lib/api.js';
import { dataReferencia } from '../domain/datas.js';
import { formatarMoeda, formatarNumero, formatarPercentual } from '../domain/format.js';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Modal from '../components/ui/Modal.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';

const ROTULO_ORIGEM_COMPLETO = {
  CE: 'Ceará (CE)',
  NE: 'Nordeste (NE)',
  BR: 'Brasil (BR)',
  EXT: 'Exterior (EXT)',
  'Não informado': 'Não informado',
};

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: '#ffffff', border: '1px solid #cbd5e0', color: '#1a202c', borderRadius: '6px' },
  itemStyle: { color: '#1a202c', fontWeight: 600 },
  labelStyle: { color: '#1a202c', fontWeight: 700 },
};

function BotaoFormula({ metrica, onAbrir }) {
  return (
    <Button
      variant="ghost"
      style={{ padding: '4px 8px', fontSize: '0.8125rem' }}
      data-testid="metrica-como-calculado"
      onClick={() => onAbrir(metrica)}
    >
      Como é calculado
    </Button>
  );
}

export default function Painel() {
  const [painel, setPainel] = useState(null);
  const [levantamentos, setLevantamentos] = useState([]);
  const [ano, setAno] = useState('');
  const [levantamentoId, setLevantamentoId] = useState('');
  const [carregando, setCarregando] = useState(true);

  const [modalFormula, setModalFormula] = useState(null);
  const [modalItens, setModalItens] = useState(null);
  const [ordemForn, setOrdemForn] = useState({ campo: 'isMedio', dir: 'desc' });

  const anoRefBruto = dataReferencia().getFullYear();
  const anoCorrente = Math.min(2027, Math.max(2025, anoRefBruto));

  useEffect(() => {
    get('/levantamentos')
      .then(({ data }) => setLevantamentos(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let ativo = true;
    const params = new URLSearchParams();
    if (ano) params.set('ano', ano);
    if (levantamentoId) params.set('levantamentoId', levantamentoId);
    get(`/painel?${params.toString()}`)
      .then(({ data }) => {
        if (ativo) setPainel(data);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [ano, levantamentoId]);

  if (carregando || !painel) {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Skeleton height="32px" largura="45%" />
        <Skeleton height="120px" />
        <Skeleton height="120px" />
      </div>
    );
  }

  const metricas = painel.metricas;
  const m1 = metricas[0];
  const m2 = metricas[1];
  const m3 = metricas[2];
  const m4 = metricas[3];
  const m5 = metricas[4];
  const m6 = metricas[5];
  const m7 = metricas[6];
  const m8 = metricas[7];
  const m9 = metricas[8];
  const m10 = metricas[9];

  const fornecedoresOrdenados = [...(m10.valor ?? [])].sort((a, b) => {
    const fator = ordemForn.dir === 'asc' ? 1 : -1;
    if (ordemForn.campo === 'nome') return a.nome.localeCompare(b.nome) * fator;
    return (a[ordemForn.campo] - b[ordemForn.campo]) * fator;
  });

  const alternarOrdem = (campo) => {
    setOrdemForn((prev) => ({
      campo,
      dir: prev.campo === campo && prev.dir === 'desc' ? 'asc' : 'desc',
    }));
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1>Painel do PLS</h1>
          <p className="page-subtitulo">
            Objetivo 3.1 e Indicador 3.01.11 (listas padronizadas de itens sustentáveis no PCA)
          </p>
        </div>
      </header>

      <div className="card" style={{ marginBottom: '20px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ width: '180px' }}>
          <label htmlFor="painel-ano" style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>
            Período (ano)
          </label>
          <select id="painel-ano" className="select" value={ano} onChange={(e) => setAno(e.target.value)}>
            <option value="">Todos os anos</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
            <option value="2027">2027</option>
          </select>
        </div>
        <div style={{ flex: '1 1 260px' }}>
          <label htmlFor="painel-lev" style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>
            Levantamento
          </label>
          <select
            id="painel-lev"
            className="select"
            value={levantamentoId}
            onChange={(e) => setLevantamentoId(e.target.value)}
          >
            <option value="">Todos os levantamentos</option>
            {levantamentos.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        {/* 1. Indicador 3.01.11 */}
        <article className="card" data-testid="metrica-cartao" style={{ gridColumn: '1 / -1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <h2 style={{ margin: 0, fontSize: '1.125rem' }}>{m1.titulo}</h2>
            <BotaoFormula metrica={m1} onAbrir={setModalFormula} />
          </div>
          <p className="texto-secundario" style={{ marginTop: 0, marginBottom: '12px', fontSize: '0.875rem' }}>
            Total acumulado de categorias de TI publicadas como listas sustentáveis no PCA (Objetivo 3.1 do PLS UFC 2025-2027).
            Cada quadro abaixo compara o <strong>realizado</strong> com a <strong>meta acumulada</strong> do ano (linha de base de 2 listas em 2024; metas acumuladas: 4 em 2025, 6 em 2026 e 7 em 2027).
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '16px' }}>
            {painel.indicador.map((ind) => (
              <div
                key={ind.ano}
                title={`Ano ${ind.ano}: ${ind.realizado} listas sustentáveis realizadas de uma meta acumulada de ${ind.meta} no PLS UFC`}
                style={{
                  border: ind.ano === anoCorrente ? '2px solid var(--cor-primaria)' : '1px solid var(--cor-borda)',
                  borderRadius: '8px',
                  padding: '12px 14px',
                  background: '#f8fafc',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <strong>{`Ano ${ind.ano}`}</strong>
                  <Badge variant={ind.atingida ? 'sucesso' : 'alerta'}>
                    {ind.atingida ? 'Meta atingida' : 'Em andamento'}
                  </Badge>
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '6px' }}>
                  <span data-testid="indicador-realizado" data-ano={ind.ano}>
                    {ind.realizado}
                  </span>
                  {' / '}
                  <span data-testid="indicador-meta" data-ano={ind.ano}>
                    {ind.meta}
                  </span>
                  <span className="texto-secundario" style={{ fontSize: '0.875rem', fontWeight: 500, marginLeft: '6px' }}>
                    listas
                  </span>
                </div>
                <p className="texto-secundario" style={{ margin: '4px 0 0 0', fontSize: '0.8125rem' }}>
                  {`${ind.realizado} realizadas de ${ind.meta} previstas (meta acumulada)`}
                </p>
              </div>
            ))}
          </div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={painel.indicador}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="ano" />
                <YAxis allowDecimals={false} />
                <RechartsTooltip
                  {...TOOLTIP_STYLE}
                  labelFormatter={(label) => `Ano ${label} (Indicador 3.01.11)`}
                  formatter={(value, name) => [`${value} listas`, name]}
                />
                <Legend />
                <Bar dataKey="realizado" name="Realizado (acumulado)" fill="#003366" />
                <Bar dataKey="meta" name="Meta do PLS" fill="#4a5568" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* 2. Itens com opção sustentável */}
        <article className="card" data-testid="metrica-cartao">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>{m2.titulo}</h2>
            <BotaoFormula metrica={m2} onAbrir={setModalFormula} />
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ fontSize: '2rem', fontWeight: 700, padding: '12px 0', color: 'var(--cor-primaria)' }}
            title="Clique para ver os itens com ao menos uma oferta de IS ≥ 60"
            onClick={() => setModalItens(m2)}
          >
            {m2.valor !== null ? formatarPercentual(m2.valor) : '—'}
          </button>
          <p className="texto-secundario" style={{ margin: 0, fontSize: '0.8125rem' }}>
            Proporção de itens com pelo menos uma oferta de selo A ou B (IS ≥ 60).
          </p>
        </article>

        {/* 3. Escolhas com selo A ou B */}
        <article className="card" data-testid="metrica-cartao">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>{m3.titulo}</h2>
            <BotaoFormula metrica={m3} onAbrir={setModalFormula} />
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ fontSize: '2rem', fontWeight: 700, padding: '12px 0', color: 'var(--cor-primaria)' }}
            title="Clique para listar as escolhas com selo A ou B"
            onClick={() => setModalItens(m3)}
          >
            {m3.valor !== null ? formatarPercentual(m3.valor) : '—'}
          </button>
          <p className="texto-secundario" style={{ margin: 0, fontSize: '0.8125rem' }}>
            Percentual de itens cuja oferta selecionada possui selo ambiental A ou B.
          </p>
        </article>

        {/* 4. IS médio das escolhas */}
        <article className="card" data-testid="metrica-cartao">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>{m4.titulo}</h2>
            <BotaoFormula metrica={m4} onAbrir={setModalFormula} />
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ fontSize: '2rem', fontWeight: 700, padding: '8px 0', color: 'var(--cor-primaria)' }}
            title="Clique para detalhar os itens ponderados no IS médio"
            onClick={() => setModalItens(m4)}
          >
            {m4.valor !== null ? formatarNumero(m4.valor, 1) : '—'}
          </button>
          <p className="texto-secundario" style={{ margin: '0 0 8px 0', fontSize: '0.8125rem' }}>
            Média do Índice de Sustentabilidade das ofertas escolhidas, ponderada pela quantidade.
          </p>
          {m4.serie?.length > 0 && (
            <div style={{ width: '100%', height: 170 }}>
              <ResponsiveContainer>
                <LineChart data={m4.serie}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mes" />
                  <YAxis domain={[0, 100]} />
                  <RechartsTooltip
                    {...TOOLTIP_STYLE}
                    labelFormatter={(label) => `Mês ${label}`}
                    formatter={(value) => [formatarNumero(value, 1), 'IS médio (0–100)']}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="isMedio" name="IS médio" stroke="#003366" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>

        {/* 5. Diferença de CTP */}
        <article className="card" data-testid="metrica-cartao">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>{m5.titulo}</h2>
            <BotaoFormula metrica={m5} onAbrir={setModalFormula} />
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ fontSize: '1.75rem', fontWeight: 700, padding: '8px 0', color: 'var(--cor-sucesso)' }}
            onClick={() => setModalItens(m5)}
          >
            {formatarMoeda(m5.valor ?? 0)}
          </button>
          <p className="texto-secundario" style={{ margin: 0, fontSize: '0.875rem' }}>
            {(m5.valor ?? 0) >= 0 ? 'Economia acumulada no ciclo de vida' : 'Acréscimo de CTP'}
          </p>
        </article>

        {/* 6. CO2e de frete evitado */}
        <article className="card" data-testid="metrica-cartao">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>{m6.titulo}</h2>
            <BotaoFormula metrica={m6} onAbrir={setModalFormula} />
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ fontSize: '1.75rem', fontWeight: 700, padding: '8px 0', color: 'var(--cor-primaria)' }}
            onClick={() => setModalItens(m6)}
          >
            {`${formatarNumero(m6.valor ?? 0, 2)} kg`}
          </button>
          <p className="texto-secundario" style={{ margin: 0, fontSize: '0.8125rem' }}>
            estimativa (fator por t·km configurado)
          </p>
        </article>

        {/* 7. Logística reversa */}
        <article className="card" data-testid="metrica-cartao">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>{m7.titulo}</h2>
            <BotaoFormula metrica={m7} onAbrir={setModalFormula} />
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ fontSize: '2rem', fontWeight: 700, padding: '12px 0', color: 'var(--cor-primaria)' }}
            title="Clique para ver o status de logística reversa por item"
            onClick={() => setModalItens(m7)}
          >
            {m7.valor !== null ? formatarPercentual(m7.valor) : '—'}
          </button>
          <p className="texto-secundario" style={{ margin: 0, fontSize: '0.8125rem' }}>
            Unidades escolhidas com garantia de recolhimento e destinação de REEE (critério A7).
          </p>
        </article>

        {/* 8. Origem da produção */}
        <article className="card" data-testid="metrica-cartao">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>{m8.titulo}</h2>
            <BotaoFormula metrica={m8} onAbrir={setModalFormula} />
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '4px 0', fontSize: '0.875rem', color: 'var(--cor-primaria)' }}
            onClick={() => setModalItens(m8)}
          >
            Ver itens por origem
          </button>
          <p className="texto-secundario" style={{ margin: '0 0 8px 0', fontSize: '0.8125rem' }}>
            Distribuição geográfica de fabricação das unidades escolhidas (CE, NE, BR, Exterior).
          </p>
          <div style={{ width: '100%', height: 185 }}>
            <ResponsiveContainer>
              <BarChart data={m8.valor}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="origem" />
                <YAxis allowDecimals={false} />
                <RechartsTooltip
                  {...TOOLTIP_STYLE}
                  labelFormatter={(label) => ROTULO_ORIGEM_COMPLETO[label] ?? label}
                  formatter={(value) => [`${value} unidades`, 'Quantidade escolhida']}
                />
                <Legend />
                <Bar dataKey="quantidade" name="Unidades por origem (A1)" fill="#003366" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* 9. Resíduo perigoso previsto */}
        <article className="card" data-testid="metrica-cartao">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>{m9.titulo}</h2>
            <BotaoFormula metrica={m9} onAbrir={setModalFormula} />
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '4px 0', fontSize: '0.875rem', color: 'var(--cor-primaria)' }}
            onClick={() => setModalItens(m9)}
          >
            {(m9.valor ?? []).length} item(ns) com risco (A6 = C)
          </button>
          <p className="texto-secundario" style={{ margin: '0 0 8px 0', fontSize: '0.8125rem' }}>
            Critério A6 = C no Quadro 4 do PLS indica resíduo perigoso (ex.: baterias chumbo-ácido de nobreaks), exigindo logística reversa (critério A7).
          </p>
          <div className="tabela-wrap">
            <table className="tabela">
              <thead>
                <tr><th>Item</th><th>Qtd.</th><th>Log. reversa</th></tr>
              </thead>
              <tbody>
                {(m9.valor ?? []).map((r, idx) => (
                  <tr key={idx}>
                    <td>{r.item}</td>
                    <td>{r.quantidade}</td>
                    <td>{r.logisticaReversa === true ? 'Sim' : r.logisticaReversa === false ? 'Não' : 'Não informado'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        {/* 10. Fornecedores por IS */}
        <article className="card" data-testid="metrica-cartao" style={{ gridColumn: '1 / -1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <h2 style={{ margin: 0, fontSize: '1.125rem' }}>{m10.titulo}</h2>
            <BotaoFormula metrica={m10} onAbrir={setModalFormula} />
          </div>
          <p className="texto-secundario" style={{ marginTop: 0, marginBottom: '12px', fontSize: '0.875rem' }}>
            Comparativo de desempenho ambiental médio (IS) e quantidade de escolhas por fornecedor. Clique nos cabeçalhos para ordenar.
          </p>
          <div className="tabela-wrap">
            <table className="tabela">
              <thead>
                <tr>
                  <th>
                    <button type="button" className="btn btn-ghost" onClick={() => alternarOrdem('nome')}>
                      Fornecedor
                    </button>
                  </th>
                  <th>Distância (km)</th>
                  <th>
                    <button type="button" className="btn btn-ghost" onClick={() => alternarOrdem('isMedio')}>
                      IS médio
                    </button>
                  </th>
                  <th>
                    <button type="button" className="btn btn-ghost" onClick={() => alternarOrdem('escolhas')}>
                      Escolhas
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {fornecedoresOrdenados.map((f) => (
                  <tr key={f.id}>
                    <td>{f.nome} ({f.cidade}/{f.uf})</td>
                    <td>{f.distanciaKm} km</td>
                    <td>{formatarNumero(f.isMedio, 1)}</td>
                    <td>{f.escolhas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </div>

      <Modal aberto={Boolean(modalFormula)} titulo={modalFormula?.titulo ?? ''} onFechar={() => setModalFormula(null)}>
        {modalFormula && (
          <div>
            <p><strong>Fórmula:</strong> {modalFormula.formula}</p>
            <p><strong>Levantamentos considerados:</strong></p>
            <ul>
              {(modalFormula.origens ?? []).map((o) => (
                <li key={o.id}>{o.nome}</li>
              ))}
            </ul>
          </div>
        )}
      </Modal>

      <Modal aberto={Boolean(modalItens)} titulo={`Itens — ${modalItens?.titulo ?? ''}`} onFechar={() => setModalItens(null)}>
        {modalItens && (
          <ul>
            {(modalItens.itensDetalhes ?? []).map((d, idx) => (
              <li key={idx}>
                {d.item ?? d.produto}:{' '}
                {d.quantidade !== undefined ? `${d.quantidade} un.` : ''}
                {d.valor !== undefined ? formatarMoeda(d.valor) : ''}
                {d.evitadoKg !== undefined ? `${formatarNumero(d.evitadoKg, 2)} kg` : ''}
                {d.selo !== undefined ? `Selo ${d.selo} (IS ${formatarNumero(d.is, 1)})` : ''}
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </div>
  );
}
