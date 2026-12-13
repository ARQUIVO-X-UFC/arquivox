import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { parseLevantamentoCSV } from '../domain/csv.js';
import { get, post, processadorGlobal } from '../lib/api.js';
import { useToast } from '../state/useToast.jsx';
import Button from '../components/ui/Button.jsx';

export default function NovoLevantamento() {
  const navigate = useNavigate();
  const { mostrarToast } = useToast();

  const [modo, setModo] = useState('csv');
  const [nome, setNome] = useState('');
  const [itensCsv, setItensCsv] = useState([]);
  const [errosCsv, setErrosCsv] = useState([]);
  const [linhasManuais, setLinhasManuais] = useState([{ nome: '', quantidade: 1, caracteristica: '', catmat: '' }]);
  const [produtos, setProdutos] = useState([]);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    get('/produtos')
      .then(({ data }) => setProdutos(data))
      .catch(() => {});
  }, []);

  const handleArquivo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv') || file.size > 1024 * 1024) {
      setItensCsv([]);
      setErrosCsv([{ linha: 0, mensagem: 'Envie um arquivo .csv de até 1 MB.' }]);
      return;
    }

    const baseNome = file.name.replace(/\.csv$/i, '').replace(/_/g, ' ').trim();
    if (!nome.trim()) {
      setNome(baseNome.slice(0, 80));
    }

    const texto = await file.text();
    const { itens, erros } = parseLevantamentoCSV(texto);
    setItensCsv(itens);
    setErrosCsv(erros);
  };

  const errosManuais = [];
  if (modo === 'manual') {
    if (linhasManuais.length === 0) {
      errosManuais.push({ linha: 0, mensagem: 'O arquivo não contém itens.' });
    } else {
      linhasManuais.forEach((l, idx) => {
        const num = idx + 1;
        const n = l.nome.trim();
        if (!n) errosManuais.push({ linha: num, mensagem: `Linha ${num}: nome é obrigatório` });
        else if (n.length > 120) errosManuais.push({ linha: num, mensagem: `Linha ${num}: nome deve ter no máximo 120 caracteres` });
        const q = Number(l.quantidade);
        if (!Number.isInteger(q) || q < 1 || q > 100000) {
          errosManuais.push({ linha: num, mensagem: `Linha ${num}: quantidade deve ser um número inteiro maior que zero` });
        }
      });
    }
  }

  const nomeTrim = nome.trim();
  const nomeValido = nomeTrim.length >= 3 && nomeTrim.length <= 80;
  const itensAtuais = modo === 'csv' ? itensCsv : linhasManuais.map((l, i) => ({
    linha: i + 2,
    nome: l.nome.trim(),
    quantidade: Number(l.quantidade),
    caracteristica: l.caracteristica.trim(),
    catmat: l.catmat.trim(),
  }));
  const errosAtuais = modo === 'csv' ? errosCsv : errosManuais;
  const podeEnviar = nomeValido && errosAtuais.length === 0 && itensAtuais.length > 0 && !enviando;

  const handleEnviar = async (e) => {
    e.preventDefault();
    if (!podeEnviar) return;
    setEnviando(true);
    try {
      const { data } = await post('/levantamentos', { nome: nomeTrim, itens: itensAtuais });
      processadorGlobal.iniciar();
      navigate(`/levantamentos/${data.id}`);
    } catch (err) {
      mostrarToast({ mensagem: err?.mensagem || 'Não foi possível criar o levantamento.' });
      setEnviando(false);
    }
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1>Novo levantamento</h1>
          <p className="page-subtitulo">Envie uma planilha CSV ou preencha os itens manualmente</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <a href="/modelos/levantamento_modelo.csv" download="levantamento_modelo.csv" className="btn btn-secondary">
            Baixar modelo CSV
          </a>
          <a
            href="/modelos/levantamento_lab_engenharia_software.csv"
            download="levantamento_lab_engenharia_software.csv"
            className="btn btn-secondary"
          >
            Baixar CSV de exemplo
          </a>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <Button variant={modo === 'csv' ? 'primary' : 'secondary'} onClick={() => setModo('csv')}>
          Enviar arquivo CSV
        </Button>
        <Button variant={modo === 'manual' ? 'primary' : 'secondary'} onClick={() => setModo('manual')}>
          Digitar itens
        </Button>
      </div>

      <form onSubmit={handleEnviar} className="card">
        <div className="campo-grupo">
          <label htmlFor="lev-nome">Nome do levantamento</label>
          <input
            id="lev-nome"
            type="text"
            className="input"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Laboratório de Engenharia de Software"
            minLength={3}
            maxLength={80}
            required
          />
          {nome.length > 0 && !nomeValido && (
            <span className="texto-erro">O nome deve ter entre 3 e 80 caracteres.</span>
          )}
        </div>

        {modo === 'csv' ? (
          <div>
            <div className="campo-grupo">
              <label htmlFor="csv-input">Arquivo CSV (separado por ponto e vírgula, até 1 MB)</label>
              <input
                id="csv-input"
                type="file"
                accept=".csv,text/csv"
                data-testid="csv-input"
                onChange={handleArquivo}
              />
            </div>

            {errosCsv.length > 0 && (
              <div style={{ marginBottom: '16px' }} role="alert">
                {errosCsv.map((err, idx) => (
                  <p key={`${err.linha}-${idx}`} className="texto-erro" data-testid="csv-erro" style={{ margin: '4px 0' }}>
                    {err.mensagem}
                  </p>
                ))}
              </div>
            )}

            {itensCsv.length > 0 && (
              <div style={{ marginBottom: '16px' }}>
                <h2 style={{ fontSize: '1.05rem', marginBottom: '8px' }}>
                  Pré-visualização ({itensCsv.length} itens válidos)
                </h2>
                <div className="tabela-wrap">
                  <table className="tabela">
                    <thead>
                      <tr>
                        <th>Linha</th>
                        <th>Item</th>
                        <th>Quantidade</th>
                        <th>Característica</th>
                        <th>CATMAT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {itensCsv.map((it) => (
                        <tr key={it.linha} data-testid="csv-preview-linha">
                          <td>{it.linha}</td>
                          <td>{it.nome}</td>
                          <td>{it.quantidade}</td>
                          <td>{it.caracteristica || '—'}</td>
                          <td>{it.catmat || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ marginBottom: '16px' }}>
            <datalist id="catalogo-produtos">
              {produtos.map((p) => (
                <option key={p.id} value={p.nome} />
              ))}
            </datalist>
            <datalist id="catalogo-catmat">
              {produtos.filter((p) => p.catmat).map((p) => (
                <option key={p.id} value={p.catmat}>{p.nome}</option>
              ))}
            </datalist>
            <div className="tabela-wrap">
              <table className="tabela">
                <thead>
                  <tr>
                    <th style={{ width: '140px' }}>CATMAT</th>
                    <th>Item</th>
                    <th style={{ width: '120px' }}>Quantidade</th>
                    <th>Característica</th>
                    <th style={{ width: '90px' }}>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {linhasManuais.map((linha, idx) => (
                    <tr key={idx}>
                      <td>
                        <input
                          type="text"
                          className="input"
                          list="catalogo-catmat"
                          placeholder="Ex.: 480452"
                          aria-label={`CATMAT do item ${idx + 1}`}
                          value={linha.catmat}
                          onChange={(e) => {
                            const val = e.target.value;
                            const copia = [...linhasManuais];
                            const prod = produtos.find((p) => p.catmat === val.trim());
                            copia[idx] = {
                              ...copia[idx],
                              catmat: val,
                              nome: prod && !copia[idx].nome.trim() ? prod.nome : copia[idx].nome,
                            };
                            setLinhasManuais(copia);
                          }}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="input"
                          list="catalogo-produtos"
                          aria-label={`Nome do item ${idx + 1}`}
                          value={linha.nome}
                          onChange={(e) => {
                            const copia = [...linhasManuais];
                            copia[idx] = { ...copia[idx], nome: e.target.value };
                            setLinhasManuais(copia);
                          }}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="input"
                          min={1}
                          max={100000}
                          aria-label={`Quantidade do item ${idx + 1}`}
                          value={linha.quantidade}
                          onChange={(e) => {
                            const copia = [...linhasManuais];
                            copia[idx] = { ...copia[idx], quantidade: e.target.value };
                            setLinhasManuais(copia);
                          }}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="input"
                          aria-label={`Característica do item ${idx + 1}`}
                          value={linha.caracteristica}
                          onChange={(e) => {
                            const copia = [...linhasManuais];
                            copia[idx] = { ...copia[idx], caracteristica: e.target.value };
                            setLinhasManuais(copia);
                          }}
                        />
                      </td>
                      <td>
                        <Button
                          variant="secondary"
                          onClick={() => setLinhasManuais(linhasManuais.filter((_, i) => i !== idx))}
                        >
                          Remover
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: '12px' }}>
              <Button
                variant="secondary"
                onClick={() => setLinhasManuais([...linhasManuais, { nome: '', quantidade: 1, caracteristica: '', catmat: '' }])}
              >
                Adicionar linha
              </Button>
            </div>
            {errosManuais.length > 0 && (
              <div style={{ marginTop: '12px' }}>
                {errosManuais.map((err, i) => (
                  <p key={i} className="texto-erro" style={{ margin: '4px 0' }}>
                    {err.mensagem}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            type="submit"
            data-testid="csv-enviar"
            disabled={!podeEnviar}
            title={!podeEnviar ? 'Preencha um nome válido e corrija os erros antes de enviar.' : undefined}
          >
            {enviando ? 'Enviando...' : 'Iniciar levantamento'}
          </Button>
        </div>
      </form>
    </div>
  );
}
