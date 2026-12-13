import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { pdf } from '@react-pdf/renderer';
import { get, post, put } from '../lib/api.js';
import { useSessao } from '../state/SessaoContext.jsx';
import { useToast } from '../state/useToast.jsx';
import { montarConteudoEtp, nomeArquivoEtp } from '../domain/etp.js';
import { formatarMoeda, formatarNumero } from '../domain/format.js';
import EtpDocumento from '../pdf/EtpDocumento.jsx';
import Button from '../components/ui/Button.jsx';
import Stepper from '../components/ui/Stepper.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import NaoEncontrada from './NaoEncontrada.jsx';

const PASSOS = [
  { id: 1, rotulo: '1. Seções 1–3', testId: 'etp-passo-1' },
  { id: 2, rotulo: '2. Seções 4–6', testId: 'etp-passo-2' },
  { id: 3, rotulo: '3. Seções 7–9', testId: 'etp-passo-3' },
  { id: 4, rotulo: '4. Seções 10–13', testId: 'etp-passo-4' },
  { id: 5, rotulo: '5. Seções 14–15', testId: 'etp-passo-5' },
];

const TEXTO_PENDENCIA = {
  '1': 'Seção 1: Número do processo',
  '2': 'Seção 2: Justificativa da necessidade',
  '5': 'Seção 5: Memória de cálculo',
  '9': 'Seção 9: Decisão sobre o parcelamento',
};

export default function EditorEtp() {
  const { id } = useParams();
  const { usuario } = useSessao();
  const { mostrarToast } = useToast();

  const [levantamento, setLevantamento] = useState(null);
  const [etp, setEtp] = useState(null);
  const [campos, setCampos] = useState({});
  const [passo, setPasso] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [gerandoPdf, setGerandoPdf] = useState(false);

  const debounceRef = useRef(null);

  useEffect(() => {
    let ativo = true;
    Promise.all([get(`/levantamentos/${id}`), get(`/levantamentos/${id}/etp`)])
      .then(([resLev, resEtp]) => {
        if (!ativo) return;
        setLevantamento(resLev.data);
        setEtp(resEtp.data);
        setCampos(resEtp.data.campos ?? {});
      })
      .catch((err) => {
        if (ativo) setErro(err);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [id]);

  const atualizarCampo = (chave, valor) => {
    setCampos((prev) => {
      const proximo = { ...prev, [chave]: valor };
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        put(`/levantamentos/${id}/etp`, { campos: proximo }).catch(() => {});
      }, 500);
      return proximo;
    });
  };

  const itensComEscolha = useMemo(
    () => (levantamento?.itens ?? []).filter((i) => i.status === 'concluido' && i.escolha),
    [levantamento],
  );
  const itensNaoEncontrados = useMemo(
    () => (levantamento?.itens ?? []).filter((i) => i.status === 'nao-encontrado'),
    [levantamento],
  );

  const escolhasMapa = useMemo(() => {
    const mapa = {};
    for (const item of itensComEscolha) {
      const of = item.ofertasAvaliadas?.find((o) => o.id === item.escolha.ofertaId);
      if (of) {
        mapa[item.id] = {
          ofertaId: of.id,
          preco: of.preco,
          ctp: of.ctp.total,
          is: of.is.valor,
          fornecedor: of.fornecedorNome,
          justificativa: item.escolha.justificativa,
        };
      }
    }
    return mapa;
  }, [itensComEscolha]);

  const conteudoEtp = useMemo(() => {
    if (!etp || !levantamento) return null;
    return montarConteudoEtp({
      numero: etp.numero,
      ano: etp.ano,
      usuario: usuario ?? {},
      levantamento,
      itens: itensComEscolha,
      escolhas: escolhasMapa,
      campos,
    });
  }, [etp, levantamento, usuario, itensComEscolha, escolhasMapa, campos]);

  if (carregando) {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Skeleton height="32px" largura="50%" />
        <Skeleton height="120px" />
      </div>
    );
  }

  if (erro?.status === 404 || !levantamento || !etp || !conteudoEtp) {
    return <NaoEncontrada />;
  }

  const pendencias = conteudoEtp.pendencias;
  const temPendencias = pendencias.length > 0;

  const gerarBlob = async () => {
    await put(`/levantamentos/${id}/etp`, { campos });
    return pdf(<EtpDocumento etp={conteudoEtp} />).toBlob();
  };

  const handleBaixarPdf = async () => {
    if (temPendencias || gerandoPdf) return;
    setGerandoPdf(true);
    try {
      const blob = await gerarBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = nomeArquivoEtp(etp.numero, etp.ano);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      await post(`/levantamentos/${id}/etp/gerado`);
      mostrarToast({ mensagem: 'ETP gerado e baixado com sucesso.' });
    } catch {
      mostrarToast({ mensagem: 'Não foi possível gerar o PDF do ETP.' });
    } finally {
      setGerandoPdf(false);
    }
  };

  const handleImprimir = async () => {
    if (temPendencias || gerandoPdf) return;
    setGerandoPdf(true);
    try {
      const blob = await gerarBlob();
      const url = URL.createObjectURL(blob);
      const janela = window.open(url, '_blank');
      if (janela) {
        janela.addEventListener('load', () => janela.print());
      }
    } finally {
      setGerandoPdf(false);
    }
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <div style={{ marginBottom: '6px' }}>
            <Link to={`/levantamentos/${id}`}>← Voltar para {levantamento.nome}</Link>
          </div>
          <h1 style={{ margin: 0 }}>{conteudoEtp.titulo}</h1>
          <p className="page-subtitulo">
            Total estimado: {formatarMoeda(conteudoEtp.totalPrevisto)} ({conteudoEtp.totalPorExtenso})
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Button
            variant="secondary"
            data-testid="etp-imprimir"
            disabled={temPendencias || gerandoPdf}
            onClick={handleImprimir}
          >
            Imprimir
          </Button>
          <Button
            data-testid="etp-baixar-pdf"
            disabled={temPendencias || gerandoPdf}
            title={temPendencias ? 'Resolva as pendências obrigatórias antes de baixar.' : undefined}
            onClick={handleBaixarPdf}
          >
            {gerandoPdf ? 'Gerando PDF...' : 'Baixar PDF'}
          </Button>
        </div>
      </header>

      {itensNaoEncontrados.length > 0 && (
        <div className="card" style={{ marginBottom: '16px', borderColor: 'var(--cor-alerta)' }}>
          <strong>Itens fora do ETP (não encontrados no catálogo):</strong>{' '}
          {itensNaoEncontrados.map((i) => i.nome).join(', ')}
        </div>
      )}

      {temPendencias && (
        <div className="card" style={{ marginBottom: '16px', borderColor: 'var(--cor-erro)' }}>
          <strong>Pendências obrigatórias para gerar o PDF:</strong>
          <ul style={{ margin: '8px 0 0 20px', padding: 0 }}>
            {pendencias.map((secId) => (
              <li key={secId} data-testid="etp-pendencias" className="texto-erro">
                {TEXTO_PENDENCIA[secId]}
              </li>
            ))}
          </ul>
        </div>
      )}

      <Stepper passos={PASSOS} passoAtual={passo} onSelecionar={setPasso} />

      <div className="card">
        {passo === 1 && (
          <div>
            <h2>Seção 1 — Informações básicas</h2>
            <p className="texto-secundario" style={{ marginTop: 0 }}>
              Identifica o número do ETP, o campus requisitante e o processo administrativo no SEI.
            </p>
            <div className="campo-grupo">
              <label htmlFor="etp-num-proc">Número do processo * (obrigatório)</label>
              <input
                id="etp-num-proc"
                type="text"
                className="input"
                data-testid="etp-campo-numeroProcesso"
                placeholder="Ex.: 23067.000123/2026-11"
                title="Informe o número do processo administrativo no formato 23067.XXXXXX/AAAA-DV"
                value={campos.numeroProcesso ?? ''}
                onChange={(e) => atualizarCampo('numeroProcesso', e.target.value)}
              />
              <span className="texto-secundario" style={{ fontSize: '0.8125rem' }}>
                Obrigatório para emissão do PDF. Utilize o número do processo no SEI (ex.: 23067.000123/2026-11).
              </span>
            </div>

            <h2>Seção 2 — Descrição da necessidade (obrigatória — art. 18, §1º, I)</h2>
            <p className="texto-secundario" style={{ marginTop: 0 }}>
              Fundamenta o problema institucional que a contratação resolve e os benefícios esperados.
            </p>
            <div className="campo-grupo">
              <label htmlFor="etp-just-nec">Justificativa da necessidade * (obrigatório)</label>
              <textarea
                id="etp-just-nec"
                className="textarea"
                rows={4}
                data-testid="etp-campo-justificativaNecessidade"
                title="Descreva por que os equipamentos são necessários para o campus ou laboratório"
                value={campos.justificativaNecessidade ?? ''}
                onChange={(e) => atualizarCampo('justificativaNecessidade', e.target.value)}
              />
              <span className="texto-secundario" style={{ fontSize: '0.8125rem' }}>
                Obrigatório pela Lei 14.133/2021. Explique a demanda acadêmica ou administrativa que motiva a compra.
              </span>
            </div>

            <h2>Seção 3 — Previsão no Plano de Contratações Anual</h2>
            <p className="texto-secundario" style={{ marginTop: 0 }}>
              Demonstra o alinhamento da contratação com o PCA da unidade e com o PLS UFC.
            </p>
            <div className="campo-grupo">
              <label htmlFor="etp-pca">Item no PCA</label>
              <input
                id="etp-pca"
                type="text"
                className="input"
                value={campos.itemPca ?? ''}
                onChange={(e) => atualizarCampo('itemPca', e.target.value)}
              />
            </div>
          </div>
        )}

        {passo === 2 && (
          <div>
            <h2>Seção 4 — Requisitos da contratação</h2>
            <p className="texto-secundario" style={{ marginTop: 0 }}>
              Especificações técnicas e critérios ambientais do Eixo 3 do PLS (selos, eficiência e logística reversa).
            </p>
            <div className="campo-grupo">
              <label htmlFor="etp-req">Requisitos adicionais</label>
              <textarea
                id="etp-req"
                className="textarea"
                rows={3}
                value={campos.requisitosAdicionais ?? ''}
                onChange={(e) => atualizarCampo('requisitosAdicionais', e.target.value)}
              />
            </div>

            <h2>Seção 5 — Estimativa das quantidades (obrigatória — art. 18, §1º, IV)</h2>
            <p className="texto-secundario" style={{ marginTop: 0 }}>
              Apresenta o racional que justifica a quantidade solicitada de cada item.
            </p>
            <div className="campo-grupo">
              <label htmlFor="etp-mem">Memória de cálculo * (obrigatório)</label>
              <textarea
                id="etp-mem"
                className="textarea"
                rows={3}
                data-testid="etp-campo-memoriaCalculo"
                title="Explique como chegou às quantidades de cada item (ex.: 1 estação por bancada)"
                value={campos.memoriaCalculo ?? ''}
                onChange={(e) => atualizarCampo('memoriaCalculo', e.target.value)}
              />
              <span className="texto-secundario" style={{ fontSize: '0.8125rem' }}>
                Obrigatório pela Lei 14.133/2021. Informe a base de cálculo (ex.: número de salas, bancadas ou servidores).
              </span>
            </div>

            <h2>Seção 6 — Levantamento de mercado (3 melhores ofertas por item)</h2>
            {itensComEscolha.map((item) => (
              <div key={item.id} style={{ marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid var(--cor-borda)' }}>
                <strong>{item.nome}</strong>
                <ul>
                  {(item.ofertasAvaliadas ?? []).slice(0, 3).map((of) => (
                    <li key={of.id}>
                      {of.fornecedorNome} — Preço {formatarMoeda(of.preco)} · CTP {formatarMoeda(of.ctp.total)} · IS {formatarNumero(of.is.valor, 1)} · {of.distanciaKm} km
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {passo === 3 && (
          <div>
            <h2>Seção 7 — Estimativa do valor da contratação (obrigatória)</h2>
            <p>
              Total previsto: <strong>{formatarMoeda(conteudoEtp.totalPrevisto)}</strong> ({conteudoEtp.totalPorExtenso})
            </p>

            <h2>Seção 8 — Descrição da solução como um todo</h2>
            <div className="campo-grupo">
              <label htmlFor="etp-sol">Descrição da solução</label>
              <textarea
                id="etp-sol"
                className="textarea"
                rows={3}
                value={campos.descricaoSolucao ?? ''}
                onChange={(e) => atualizarCampo('descricaoSolucao', e.target.value)}
              />
            </div>

            <h2>Seção 9 — Justificativa para o parcelamento ou não da contratação (obrigatória — art. 18, §1º, VIII)</h2>
            <p className="texto-secundario" style={{ marginTop: 0 }}>
              Define se a licitação será adjudicada por item (parcelada) ou em lote único.
            </p>
            <div className="campo-grupo">
              <label htmlFor="etp-parc">Decisão sobre o parcelamento * (obrigatório)</label>
              <select
                id="etp-parc"
                className="select"
                data-testid="etp-campo-parcelamento"
                title="Selecione se a contratação será parcelada por item ou em lote único"
                value={campos.decisaoParcelamento ?? ''}
                onChange={(e) => atualizarCampo('decisaoParcelamento', e.target.value || null)}
              >
                <option value="">Selecione...</option>
                <option value="parcelar">Parcelar por item</option>
                <option value="nao-parcelar">Não parcelar (lote único)</option>
              </select>
              <span className="texto-secundario" style={{ fontSize: '0.8125rem' }}>
                Obrigatório pela Lei 14.133/2021. O parcelamento por item é a regra quando não há prejuízo técnico.
              </span>
            </div>
          </div>
        )}

        {passo === 4 && (
          <div>
            <h2>Seção 10 — Resultados pretendidos</h2>
            <p>{conteudoEtp.secoes.find((s) => s.id === '10')?.texto}</p>

            <h2>Seção 11 — Providências a serem adotadas</h2>
            <div className="campo-grupo">
              <label htmlFor="etp-prov">Providências</label>
              <textarea
                id="etp-prov"
                className="textarea"
                rows={3}
                value={campos.providencias ?? ''}
                onChange={(e) => atualizarCampo('providencias', e.target.value)}
              />
            </div>

            <h2>Seção 12 — Contratações correlatas e/ou interdependentes</h2>
            <div className="campo-grupo">
              <label htmlFor="etp-corr">Contratações correlatas</label>
              <input
                id="etp-corr"
                type="text"
                className="input"
                value={campos.correlatas ?? ''}
                placeholder="Não há."
                onChange={(e) => atualizarCampo('correlatas', e.target.value)}
              />
            </div>

            <h2>Seção 13 — Impactos ambientais e medidas mitigadoras</h2>
            <p>{conteudoEtp.secoes.find((s) => s.id === '13')?.texto}</p>
          </div>
        )}

        {passo === 5 && (
          <div>
            <h2>Seção 14 — Declaração de viabilidade (obrigatória)</h2>
            <div className="campo-grupo">
              <label htmlFor="etp-viab">Complemento à declaração de viabilidade</label>
              <textarea
                id="etp-viab"
                className="textarea"
                rows={3}
                value={campos.justificativaViabilidade ?? ''}
                onChange={(e) => atualizarCampo('justificativaViabilidade', e.target.value)}
              />
            </div>

            <h2>Seção 15 — Responsáveis</h2>
            <pre style={{ fontFamily: 'inherit', whiteSpace: 'pre-wrap' }}>
              {conteudoEtp.secoes.find((s) => s.id === '15')?.texto}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
