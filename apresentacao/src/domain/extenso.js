const UNIDADES = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];
const ESPECIAIS = ['dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZENAS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const CENTENAS = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];

function extensoAte999(n) {
  if (n === 0) return '';
  if (n === 100) return 'cem';

  const partes = [];
  const c = Math.floor(n / 100);
  const resto = n % 100;
  if (c > 0) partes.push(CENTENAS[c]);

  if (resto >= 10 && resto <= 19) {
    partes.push(ESPECIAIS[resto - 10]);
  } else {
    const d = Math.floor(resto / 10);
    const u = resto % 10;
    if (d > 0) partes.push(DEZENAS[d]);
    if (u > 0) partes.push(UNIDADES[u]);
  }

  return partes.join(' e ');
}

function juntarGrupos(grupos) {
  let resultado = '';
  for (let i = 0; i < grupos.length; i++) {
    const atual = grupos[i];
    if (!atual.texto) continue;
    if (!resultado) {
      resultado = atual.texto;
    } else {
      const usarE = atual.valor < 100 || atual.valor % 100 === 0;
      resultado += (usarE ? ' e ' : ' ') + atual.texto;
    }
  }
  return resultado;
}

/**
 * Converte um valor monetário em reais (0 a 999.999.999,99) para texto por extenso em português.
 * @param {number} valor
 * @returns {string}
 */
export function valorPorExtenso(valor) {
  if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0 || valor > 999999999.99) {
    throw new RangeError('Valor fora da faixa permitida (0 a 999.999.999,99).');
  }

  const totalCentavos = Math.round(valor * 100);
  if (totalCentavos === 0) return 'zero reais';

  const inteiro = Math.floor(totalCentavos / 100);
  const centavos = totalCentavos % 100;

  const partes = [];

  if (inteiro > 0) {
    const milhoes = Math.floor(inteiro / 1000000);
    const milhares = Math.floor((inteiro % 1000000) / 1000);
    const unidades = inteiro % 1000;

    const grupos = [
      {
        valor: milhoes,
        texto: milhoes === 0 ? '' : milhoes === 1 ? 'um milhão' : `${extensoAte999(milhoes)} milhões`,
      },
      {
        valor: milhares,
        texto: milhares === 0 ? '' : milhares === 1 ? 'mil' : `${extensoAte999(milhares)} mil`,
      },
      {
        valor: unidades,
        texto: extensoAte999(unidades),
      },
    ];

    let textoInteiro = juntarGrupos(grupos);
    if (inteiro === 1) {
      textoInteiro += ' real';
    } else if (milhoes >= 1 && milhares === 0 && unidades === 0) {
      textoInteiro += ' de reais';
    } else {
      textoInteiro += ' reais';
    }
    partes.push(textoInteiro);
  }

  if (centavos > 0) {
    const textoCentavos = extensoAte999(centavos) + (centavos === 1 ? ' centavo' : ' centavos');
    partes.push(textoCentavos);
  }

  return partes.join(' e ');
}
