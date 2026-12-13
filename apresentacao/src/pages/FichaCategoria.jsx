import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { get, post, put } from '../lib/api.js';
import { useToast } from '../state/useToast.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import NaoEncontrada from './NaoEncontrada.jsx';

const CAMPOS_FICHA = [
  {
    codigo: 'A2',
    titulo: 'Matéria-prima (A2)',
    opcoes: [
      { valor: 'A', rotulo: 'A — Renovável' },
      { valor: 'B', rotulo: 'B — Não renovável' },
    ],
  },
  {
    codigo: 'A3',
    titulo: 'Reutilização (A3)',
    opcoes: [
      { valor: 'A', rotulo: 'A — Reutilizável' },
      { valor: 'B', rotulo: 'B — Descartável' },
    ],
  },
  {
    codigo: 'A4',
    titulo: 'Vida útil estimada (A4)',
    opcoes: [
      { valor: 'A', rotulo: 'A — > 10 anos' },
      { valor: 'B', rotulo: 'B — 5 a 10 anos' },
      { valor: 'C', rotulo: 'C — < 5 anos' },
    ],
  },
  {
    codigo: 'A5',
    titulo: 'Necessidade de manutenção (A5)',
    opcoes: [
      { valor: 'A', rotulo: 'A — Sem manutenção' },
      { valor: 'B', rotulo: 'B — Baixa' },
      { valor: 'C', rotulo: 'C — Recorrente' },
    ],
  },
  {
    codigo: 'A6',
    titulo: 'Destinação após uso (A6)',
    opcoes: [
      { valor: 'A', rotulo: 'A — Reciclável' },
      { valor: 'B', rotulo: 'B — Não reciclável' },
      { valor: 'C', rotulo: 'C — Perigoso' },
    ],
  },
  {
    codigo: 'B4',
    titulo: 'Qualidade / durabilidade (B4)',
    opcoes: [
      { valor: 'A', rotulo: 'A — Comprovado' },
      { valor: 'B', rotulo: 'B — Não comprovado' },
    ],
  },
  {
    codigo: 'B5',
    titulo: 'Substâncias perigosas — RoHS (B5)',
    opcoes: [
      { valor: 'A', rotulo: 'A — Conforme RoHS' },
      { valor: 'B', rotulo: 'B — Não comprovado' },
    ],
  },
];

const ROTULO_STATUS = {
  sugestao: 'Sugestão',
  validada: 'Validada',
  publicada: 'Publicada',
};

export default function FichaCategoria() {
  const { produtoId } = useParams();
  const { mostrarToast } = useToast();
  const [ficha, setFicha] = useState(null);
  const [produto, setProduto] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    let ativo = true;
    Promise.all([get(`/fichas/${produtoId}`), get('/produtos')])
      .then(([resFicha, resProds]) => {
        if (!ativo) return;
        setFicha(resFicha.data);
        setProduto(resProds.data.find((p) => p.id === produtoId) ?? null);
      })
      .catch((err) => {
        if (ativo) setErro(err);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [produtoId]);

  if (carregando) {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Skeleton height="32px" largura="50%" />
        <Skeleton height="24px" />
        <Skeleton height="24px" />
      </div>
    );
  }

  if (erro?.status === 404 || !ficha) {
    return <NaoEncontrada />;
  }

  const editavel = ficha.status !== 'publicada';

  const handleAlterarCriterio = async (codigo, valor) => {
    try {
      const { data } = await put(`/fichas/${produtoId}`, { criterios: { [codigo]: valor } });
      setFicha(data);
    } catch (err) {
      mostrarToast({ mensagem: err?.mensagem || 'Não foi possível atualizar o critério.' });
    }
  };

  const handleValidar = async () => {
    const { data } = await post(`/fichas/${produtoId}/validar`);
    setFicha(data);
    mostrarToast({ mensagem: 'Ficha validada.' });
  };

  const handlePublicar = async () => {
    const { data } = await post(`/fichas/${produtoId}/publicar`);
    setFicha(data);
    mostrarToast({ mensagem: 'Lista sustentável publicada no Indicador 3.01.11.' });
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <div style={{ marginBottom: '6px' }}>
            <Link to="/levantamentos">← Voltar para levantamentos</Link>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0 }}>{produto?.nome ?? produtoId}</h1>
            <Badge
              variant={ficha.status === 'publicada' ? 'sucesso' : ficha.status === 'validada' ? 'info' : 'alerta'}
              data-testid="ficha-status"
            >
              {ROTULO_STATUS[ficha.status]}
            </Badge>
          </div>
          {ficha.status === 'sugestao' && (
            <p style={{ marginTop: '6px', color: 'var(--cor-alerta)', fontWeight: 600 }}>
              Sugestão — revise antes de validar
            </p>
          )}
          {ficha.publicadaEm && (
            <p className="page-subtitulo">Publicada em {ficha.publicadaEm}</p>
          )}
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Button
            variant="secondary"
            data-testid="ficha-validar"
            disabled={ficha.status !== 'sugestao'}
            onClick={handleValidar}
          >
            Validar ficha
          </Button>
          <Button
            data-testid="ficha-publicar"
            disabled={ficha.status !== 'validada'}
            title={ficha.status !== 'validada' ? 'Valide a ficha antes de publicar.' : undefined}
            onClick={handlePublicar}
          >
            Publicar lista sustentável
          </Button>
        </div>
      </header>

      <section className="card">
        <h2 style={{ fontSize: '1.125rem', marginBottom: '16px' }}>Critérios de categoria — Quadro 4 do PLS</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          {CAMPOS_FICHA.map((campo) => (
            <div className="campo-grupo" key={campo.codigo}>
              <label htmlFor={`ficha-${campo.codigo}`}>{campo.titulo}</label>
              <select
                id={`ficha-${campo.codigo}`}
                className="select"
                disabled={!editavel}
                value={ficha.criterios[campo.codigo]}
                onChange={(e) => handleAlterarCriterio(campo.codigo, e.target.value)}
              >
                {campo.opcoes.map((op) => (
                  <option key={op.valor} value={op.valor}>
                    {op.rotulo}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
