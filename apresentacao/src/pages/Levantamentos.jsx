import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { get, del, post } from '../lib/api.js';
import { useToast } from '../state/useToast.jsx';
import { formatarNumero } from '../domain/format.js';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

const ROTULO_STATUS = {
  processando: { texto: 'Processando', variant: 'info' },
  concluido: { texto: 'Concluído', variant: 'sucesso' },
  'etp-gerado': { texto: 'ETP gerado', variant: 'alerta' },
};

function calcularIsMedio(lev) {
  const comEscolha = lev.itens.filter((i) => i.escolha && i.ofertasAvaliadas?.length > 0);
  if (comEscolha.length === 0) return null;
  let soma = 0;
  let qtd = 0;
  for (const item of comEscolha) {
    const of = item.ofertasAvaliadas.find((o) => o.id === item.escolha.ofertaId);
    if (of) {
      soma += of.is.valor * item.quantidade;
      qtd += item.quantidade;
    }
  }
  return qtd > 0 ? soma / qtd : null;
}

export default function Levantamentos() {
  const [lista, setLista] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('');
  const { mostrarToast } = useToast();

  const carregar = () => {
    setCarregando(true);
    get('/levantamentos')
      .then(({ data }) => setLista(data))
      .finally(() => setCarregando(false));
  };

  useEffect(() => {
    let ativo = true;
    get('/levantamentos')
      .then(({ data }) => {
        if (ativo) setLista(data);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  const handleExcluir = async (id, nome) => {
    setLista((prev) => prev.filter((l) => l.id !== id));
    try {
      const { data } = await del(`/levantamentos/${id}`);
      mostrarToast({
        mensagem: `Levantamento "${nome}" excluído.`,
        acaoLabel: 'Desfazer',
        acaoTestId: 'toast-desfazer',
        duracao: 8000,
        onAcao: async () => {
          await post('/levantamentos/restaurar', { desfazerToken: data.desfazerToken });
          carregar();
        },
      });
    } catch {
      carregar();
    }
  };

  const filtrados = lista.filter((l) => {
    const bateNome = !busca.trim() || l.nome.toLowerCase().includes(busca.trim().toLowerCase());
    const bateStatus = !filtroStatus || l.status === filtroStatus;
    return bateNome && bateStatus;
  });

  return (
    <div>
      <header className="page-header">
        <div>
          <h1>Levantamentos</h1>
          <p className="page-subtitulo">Listas de equipamentos analisadas segundo o Eixo 3 do PLS UFC</p>
        </div>
        <Link to="/levantamentos/novo" className="btn btn-primary">
          Novo levantamento
        </Link>
      </header>

      <div className="card" style={{ marginBottom: '20px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 260px' }}>
          <label htmlFor="busca-levantamentos" style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>
            Buscar por nome
          </label>
          <input
            id="busca-levantamentos"
            type="search"
            className="input"
            placeholder="Ex.: Redes"
            data-atalho-busca="true"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <div style={{ width: '220px' }}>
          <label htmlFor="filtro-status" style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>
            Status
          </label>
          <select
            id="filtro-status"
            className="select"
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
          >
            <option value="">Todos</option>
            <option value="processando">Processando</option>
            <option value="concluido">Concluído</option>
            <option value="etp-gerado">ETP gerado</option>
          </select>
        </div>
      </div>

      {carregando ? (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Skeleton height="28px" />
          <Skeleton height="28px" />
          <Skeleton height="28px" />
        </div>
      ) : filtrados.length === 0 ? (
        <EmptyState
          titulo="Nenhum levantamento encontrado"
          descricao="Crie um novo levantamento por CSV ou digite os itens manualmente."
          acao={
            <Link to="/levantamentos/novo" className="btn btn-primary">
              Criar levantamento
            </Link>
          }
        />
      ) : (
        <div className="card tabela-wrap" style={{ padding: 0 }}>
          <table className="tabela">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Criado em</th>
                <th>Status</th>
                <th>Progresso</th>
                <th>IS médio</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((lev) => {
                const st = ROTULO_STATUS[lev.status] ?? { texto: lev.status, variant: 'default' };
                const proc = lev.itens.filter((i) => i.status !== 'pendente').length;
                const isMed = calcularIsMedio(lev);
                return (
                  <tr key={lev.id} data-testid="levantamento-linha">
                    <td>
                      <Link to={`/levantamentos/${lev.id}`} style={{ fontWeight: 600 }}>
                        {lev.nome}
                      </Link>
                    </td>
                    <td>{new Date(lev.criadoEm).toLocaleDateString('pt-BR')}</td>
                    <td>
                      <Badge variant={st.variant} data-testid="levantamento-status">
                        {st.texto}
                      </Badge>
                    </td>
                    <td>{`${proc} de ${lev.itens.length}`}</td>
                    <td>{isMed !== null ? formatarNumero(isMed, 1) : '—'}</td>
                    <td>
                      <Button
                        variant="secondary"
                        data-testid="levantamento-excluir"
                        onClick={() => handleExcluir(lev.id, lev.nome)}
                      >
                        Excluir
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
