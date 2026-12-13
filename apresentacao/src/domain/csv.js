export const LIMITE_ITENS = 200;

/**
 * Interpreta e valida um arquivo CSV de levantamento no formato `nome;quantidade;caracteristica`.
 * @param {string} texto
 * @returns {{ itens: Array<{ linha:number, nome:string, quantidade:number, caracteristica:string }>, erros: Array<{ linha:number, mensagem:string }> }}
 */
export function parseLevantamentoCSV(texto) {
  const semBom = (texto ?? '').replace(/^\uFEFF/, '');
  const linhas = semBom.replace(/\r\n/g, '\n').split('\n');

  const cabecalho = (linhas[0] ?? '')
    .split(';')
    .map((c) => c.trim().toLowerCase());

  const cabecalhoBase =
    cabecalho[0] === 'nome' && cabecalho[1] === 'quantidade' && cabecalho[2] === 'caracteristica';
  const temCatmat = cabecalho.length === 4 && cabecalho[3] === 'catmat';

  if (!cabecalhoBase || (cabecalho.length !== 3 && !temCatmat)) {
    return {
      itens: [],
      erros: [{ linha: 1, mensagem: 'Cabeçalho inválido: esperado nome;quantidade;caracteristica' }],
    };
  }

  const itens = [];
  const erros = [];
  let totalLinhasDados = 0;

  for (let i = 1; i < linhas.length; i++) {
    const bruta = linhas[i];
    if (bruta.trim() === '') continue;

    totalLinhasDados++;
    const numeroLinha = i + 1;
    const partes = bruta.split(';');
    const nome = (partes[0] ?? '').trim();
    const qtdStr = (partes[1] ?? '').trim();
    const caracteristica = (partes[2] ?? '').trim();
    const catmat = temCatmat ? (partes[3] ?? '').trim() : '';

    let linhaTemErro = false;

    if (!nome) {
      erros.push({ linha: numeroLinha, mensagem: `Linha ${numeroLinha}: nome é obrigatório` });
      linhaTemErro = true;
    } else if (nome.length > 120) {
      erros.push({ linha: numeroLinha, mensagem: `Linha ${numeroLinha}: nome deve ter no máximo 120 caracteres` });
      linhaTemErro = true;
    }

    const qtdValida = /^\d+$/.test(qtdStr) && Number(qtdStr) >= 1 && Number(qtdStr) <= 100000;
    if (!qtdValida) {
      erros.push({ linha: numeroLinha, mensagem: `Linha ${numeroLinha}: quantidade deve ser um número inteiro maior que zero` });
      linhaTemErro = true;
    }

    if (!linhaTemErro) {
      const item = {
        linha: numeroLinha,
        nome,
        quantidade: Number(qtdStr),
        caracteristica,
      };
      if (temCatmat) {
        item.catmat = catmat;
      }
      itens.push(item);
    }
  }

  if (totalLinhasDados === 0) {
    return {
      itens: [],
      erros: [{ linha: 0, mensagem: 'O arquivo não contém itens.' }],
    };
  }

  if (totalLinhasDados > LIMITE_ITENS) {
    return {
      itens: [],
      erros: [{ linha: 0, mensagem: 'O arquivo excede o limite de 200 itens.' }],
    };
  }

  return { itens, erros };
}
