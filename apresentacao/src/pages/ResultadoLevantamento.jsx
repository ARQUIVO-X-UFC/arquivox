import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { get, post, put, processadorGlobal } from '../lib/api.js';
import { useLevantamento } from '../state/useLevantamento.js';
import { usePreferencias } from '../state/PreferenciasContext.jsx';
import { formatarMoeda, formatarNumero } from '../domain/format.js';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import SeloIS from '../components/ui/SeloIS.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import RangeInput from '../components/ui/RangeInput.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import NaoEncontrada from './NaoEncontrada.jsx';

const ROTULO_STATUS = {
  processando: { texto: 'Processando', variant: 'info' },
  concluido: { texto: 'Concluído', variant: 'sucesso' },
  'etp-gerado': { texto: 'ETP gerado', variant: 'alerta' },
};

function formatarDuracao(ms) {
  const totalSeg = Math.max(0, Math.floor(ms / 1000));
  const min = String(Math.floor(totalSeg / 60)).padStart(2, '0');
  const seg = String(totalSeg % 60).padStart(2, '0');
  return `${min}:${seg}`;
}

export default function ResultadoLevantamento() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { w, setW } = usePreferencias();
  const { levantamento, carregando, erro, recarregar } = useLevantamento(id);
  const [produtos, setProdutos] = useState([]);
  const [agora, setAgora] = useState(() => Date.now());

  useEffect(() => {
    get('/produtos')
      .then(({ data }) => setProdutos(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (levantamento?.status !== 'processando') return undefined;
    const timer = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [levantamento?.status]);

  if (carregando) {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Skeleton height="32px" largura="50%" />
        <Skeleton height="24px" />
        <Skeleton height="24px" />
      </div>
    );
  }

  if (erro?.status === 404 || !levantamento) {
    return <NaoEncontrada />;
  }

  const total = levantamento.itens.length;
  const processados = levantamento.itens.filter((i) => i.status !== 'pendente').length;
  const concluidos = levantamento.itens.filter((i) => i.status === 'concluido');
  const todosEscolhidos = concluidos.length > 0 && concluidos.every((i) => Boolean(i.escolha));
  const podeGerarEtp = levantamento.status !== 'processando' && todosEscolhidos;
  const st = ROTULO_STATUS[levantamento.status] ?? { texto: levantamento.status, variant: 'default' };

  const iniciadoMs = new Date(levantamento.iniciadoEm).getTime();
  const fimMs = levantamento.concluidoEm ? new Date(levantamento.concluidoEm).getTime() : agora;

  const handleAssociar = async (itemId, produtoId) => {
    await put(`/levantamentos/${levantamento.id}/itens/${itemId}/produto`, { produtoId });
    processadorGlobal.iniciar();
    await recarregar();
  };

  const handleEscolherMelhores = async () => {
    await post(`/levantamentos/${levantamento.id}/escolher-melhores`, { w });
    await recarregar();
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0 }}>{levantamento.nome}</h1>
            <Badge
              variant={st.variant}
              data-testid="status-levantamento"
              data-status={levantamento.status}
            >
              {st.texto}
            </Badge>
          </div>
          <p className="page-subtitulo">
            Criado em {new Date(levantamento.criadoEm).toLocaleDateString('pt-BR')}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Button
            variant="secondary"
            data-testid="escolher-melhores"
            disabled={levantamento.status === 'processando' || concluidos.length === 0}
            onClick={handleEscolherMelhores}
          >
            Escolher melhores ofertas
          </Button>
          <Button
            data-testid="gerar-etp"
            disabled={!podeGerarEtp}
            title={
              concluidos.length === 0 && levantamento.status !== 'processando'
                ? 'Nenhum item tem ofertas.'
                : !podeGerarEtp
                  ? 'Escolha uma oferta para cada item concluído antes de gerar o ETP.'
                  : undefined
            }
            onClick={() => navigate(`/levantamentos/${levantamento.id}/etp`)}
          >
            Gerar ETP
          </Button>
        </div>
      </header>

      <section className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
          <span data-testid="progresso-processamento" style={{ fontWeight: 600 }}>
            {`${processados} de ${total} itens processados`}
          </span>
          <span className="texto-secundario">
            Tempo decorrido: {formatarDuracao(fimMs - iniciadoMs)}
          </span>
        </div>
        <ProgressBar atual={processados} total={total} label="Progresso do levantamento" />
        <div style={{ marginTop: '16px' }}>
          <RangeInput
            id="peso-custo-resultado"
            label="Prioridade"
            value={w}
            onChange={setW}
            testId="peso-custo"
          />
        </div>
      </section>

      <section className="card tabela-wrap" style={{ padding: 0 }}>
        <table className="tabela">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qtd.</th>
              <th>Status</th>
              <th>Melhor oferta</th>
              <th>Preço</th>
              <th>CTP</th>
              <th>IS / Selo</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            {levantamento.itens.map((item) => {
              const melhor = item.ofertasAvaliadas?.[0] ?? null;
              const escolhida = item.escolha
                ? item.ofertasAvaliadas?.find((o) => o.id === item.escolha.ofertaId)
                : null;
              const prodRelacionado = item.produtoId
                ? produtos.find((p) => p.id === item.produtoId)
                : null;
              const catmatExibido = item.catmat || prodRelacionado?.catmat || '';
              return (
                <tr key={item.id} data-testid="item-linha" data-item-id={item.id} data-status={item.status}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600 }}>{item.nome}</span>
                      {catmatExibido && (
                        <Badge data-testid="item-catmat" title="Código CATMAT do catálogo de materiais">
                          {`CATMAT ${catmatExibido}`}
                        </Badge>
                      )}
                    </div>
                    {item.caracteristica && (
                      <div className="texto-secundario" style={{ fontSize: '0.875rem' }}>
                        {item.caracteristica}
                      </div>
                    )}
                    {item.status === 'nao-encontrado' && (
                      <div data-testid="item-sugestoes" style={{ marginTop: '8px', display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Sugestões:</span>
                        {item.sugestoes.map((pid) => {
                          const prod = produtos.find((p) => p.id === pid);
                          return (
                            <Button
                              key={pid}
                              variant="secondary"
                              style={{ padding: '4px 8px', fontSize: '0.8125rem' }}
                              onClick={() => handleAssociar(item.id, pid)}
                            >
                              {prod?.nome ?? pid}
                            </Button>
                          );
                        })}
                      </div>
                    )}
                  </td>
                  <td>{item.quantidade}</td>
                  <td>
                    {item.status === 'pendente' && <Badge>Pendente</Badge>}
                    {item.status === 'concluido' && <Badge variant="sucesso">Concluído</Badge>}
                    {item.status === 'nao-encontrado' && <Badge variant="alerta">Não encontrado</Badge>}
                  </td>
                  <td>
                    {melhor ? (
                      <div>
                        <div>{melhor.fornecedorNome}</div>
                        <div className="texto-secundario" style={{ fontSize: '0.8125rem' }}>
                          {item.ofertasAvaliadas.length} ofertas · {escolhida ? `Escolhida: ${escolhida.fornecedorNome}` : 'Sem escolha'}
                        </div>
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>{melhor ? formatarMoeda(melhor.preco) : '—'}</td>
                  <td>{melhor ? formatarMoeda(melhor.ctp.total) : '—'}</td>
                  <td>
                    {melhor ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>{formatarNumero(melhor.is.valor, 1)}</span>
                        <SeloIS selo={melhor.selo} />
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    {item.status === 'concluido' ? (
                      <Link
                        to={`/levantamentos/${levantamento.id}/itens/${item.id}`}
                        className="btn btn-secondary"
                        data-testid="item-abrir"
                      >
                        Comparar ofertas
                      </Link>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
