import { useEffect, useState } from 'react';
import { get, post } from '../lib/api.js';
import { notaDistancia } from '../domain/criterios.js';
import { formatarNumero } from '../domain/format.js';
import { useToast } from '../state/useToast.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';

export default function Fornecedores() {
  const { mostrarToast } = useToast();
  const [fornecedores, setFornecedores] = useState([]);
  const [painelFornecedores, setPainelFornecedores] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const [modalAberto, setModalAberto] = useState(false);
  const [nome, setNome] = useState('');
  const [cidade, setCidade] = useState('');
  const [uf, setUf] = useState('CE');
  const [distanciaKm, setDistanciaKm] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [erroForm, setErroForm] = useState('');
  const [salvando, setSalvando] = useState(false);

  const carregar = () => {
    Promise.all([get('/fornecedores'), get('/painel')])
      .then(([resForn, resPainel]) => {
        const ordenados = [...resForn.data].sort((a, b) => a.distanciaKm - b.distanciaKm);
        setFornecedores(ordenados);
        setPainelFornecedores(resPainel.data.metricas[9]?.valor ?? []);
      })
      .finally(() => setCarregando(false));
  };

  useEffect(() => {
    let ativo = true;
    Promise.all([get('/fornecedores'), get('/painel')])
      .then(([resForn, resPainel]) => {
        if (!ativo) return;
        const ordenados = [...resForn.data].sort((a, b) => a.distanciaKm - b.distanciaKm);
        setFornecedores(ordenados);
        setPainelFornecedores(resPainel.data.metricas[9]?.valor ?? []);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  const handleAdicionar = async (e) => {
    e.preventDefault();
    setErroForm('');
    setSalvando(true);
    try {
      await post('/fornecedores', {
        nome,
        cidade,
        uf,
        distanciaKm: Number(distanciaKm),
        cnpj,
      });
      setModalAberto(false);
      setNome('');
      setCidade('');
      setUf('CE');
      setDistanciaKm('');
      setCnpj('');
      mostrarToast({ mensagem: 'Fornecedor adicionado com sucesso.' });
      carregar();
    } catch (err) {
      setErroForm(err?.mensagem || 'Não foi possível adicionar o fornecedor.');
    } finally {
      setSalvando(false);
    }
  };

  if (carregando) {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Skeleton height="32px" largura="40%" />
        <Skeleton height="24px" />
        <Skeleton height="24px" />
      </div>
    );
  }

  return (
    <div>
      <header className="page-header">
        <div>
          <h1>Fornecedores</h1>
          <p className="page-subtitulo">
            Ordenados pela distância rodoviária até o Campus Quixadá (critério B1)
          </p>
        </div>
        <Button data-testid="fornecedor-adicionar" onClick={() => setModalAberto(true)}>
          Adicionar fornecedor
        </Button>
      </header>

      <div className="card tabela-wrap" style={{ padding: 0 }}>
        <table className="tabela">
          <thead>
            <tr>
              <th>Fornecedor</th>
              <th>Cidade / UF</th>
              <th>Distância</th>
              <th>Faixa B1</th>
              <th>Ofertas</th>
              <th>IS médio</th>
            </tr>
          </thead>
          <tbody>
            {fornecedores.map((f) => {
              const b1 = notaDistancia(f.distanciaKm);
              const numOfertas = f.numOfertas ?? 0;
              const infoPainel = painelFornecedores.find((pf) => pf.id === f.id);
              return (
                <tr key={f.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{f.nome}</div>
                    <div className="texto-secundario" style={{ fontSize: '0.8125rem' }}>{f.cnpj}</div>
                  </td>
                  <td>{`${f.cidade}/${f.uf}`}</td>
                  <td>{`${f.distanciaKm} km`}</td>
                  <td>{`Nota ${b1}`}</td>
                  <td>{numOfertas}</td>
                  <td>{infoPainel ? formatarNumero(infoPainel.isMedio, 1) : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal aberto={modalAberto} titulo="Adicionar fornecedor" onFechar={() => setModalAberto(false)}>
        <form onSubmit={handleAdicionar}>
          <div className="campo-grupo">
            <label htmlFor="forn-nome">Razão social / Nome *</label>
            <input
              id="forn-nome"
              type="text"
              className="input"
              required
              minLength={3}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
            <div className="campo-grupo">
              <label htmlFor="forn-cidade">Cidade *</label>
              <input
                id="forn-cidade"
                type="text"
                className="input"
                required
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
              />
            </div>
            <div className="campo-grupo">
              <label htmlFor="forn-uf">UF *</label>
              <input
                id="forn-uf"
                type="text"
                className="input"
                required
                maxLength={2}
                value={uf}
                onChange={(e) => setUf(e.target.value.toUpperCase())}
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="campo-grupo">
              <label htmlFor="forn-dist">Distância até Quixadá (km) *</label>
              <input
                id="forn-dist"
                type="number"
                className="input"
                required
                min={0}
                value={distanciaKm}
                onChange={(e) => setDistanciaKm(e.target.value)}
              />
            </div>
            <div className="campo-grupo">
              <label htmlFor="forn-cnpj">CNPJ *</label>
              <input
                id="forn-cnpj"
                type="text"
                className="input"
                required
                placeholder="00.000.000/0001-00"
                value={cnpj}
                onChange={(e) => setCnpj(e.target.value)}
              />
            </div>
          </div>
          {erroForm && <p className="texto-erro">{erroForm}</p>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <Button variant="secondary" onClick={() => setModalAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar fornecedor'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
