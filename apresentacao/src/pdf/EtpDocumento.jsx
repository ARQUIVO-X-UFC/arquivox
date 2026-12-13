import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { formatarMoeda } from '../domain/format.js';

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 11,
    paddingTop: 72,
    paddingBottom: 64,
    paddingHorizontal: 70,
    lineHeight: 1.4,
    color: '#1a202c',
  },
  header: {
    position: 'absolute',
    top: 28,
    left: 70,
    right: 70,
    borderBottomWidth: 0.5,
    borderBottomColor: '#4a5568',
    paddingBottom: 6,
    fontSize: 9,
    color: '#4a5568',
  },
  headerInst: {
    fontFamily: 'Helvetica-Bold',
    color: '#1a202c',
  },
  footer: {
    position: 'absolute',
    bottom: 28,
    left: 70,
    right: 70,
    borderTopWidth: 0.5,
    borderTopColor: '#cbd5e0',
    paddingTop: 6,
    fontSize: 9,
    color: '#4a5568',
    textAlign: 'right',
  },
  docTitulo: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 14,
    marginBottom: 14,
    textAlign: 'center',
  },
  secao: {
    marginBottom: 12,
  },
  secaoTitulo: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 12,
    marginBottom: 4,
  },
  texto: {
    fontSize: 11,
    marginBottom: 4,
  },
  tabela: {
    marginTop: 6,
    marginBottom: 6,
    borderWidth: 0.5,
    borderColor: '#333333',
  },
  trHeader: {
    flexDirection: 'row',
    backgroundColor: '#edf2f7',
    borderBottomWidth: 0.5,
    borderBottomColor: '#333333',
    fontFamily: 'Helvetica-Bold',
    fontSize: 9,
  },
  tr: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: '#cbd5e0',
    fontSize: 9,
  },
  td: {
    padding: 4,
    borderRightWidth: 0.5,
    borderRightColor: '#cbd5e0',
  },
});

export default function EtpDocumento({ etp }) {
  return (
    <Document title={etp.titulo}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header} fixed>
          <Text style={styles.headerInst}>
            {`${etp.cabecalho.instituicao} – ${etp.cabecalho.unidade}`}
          </Text>
          <Text>{etp.titulo}</Text>
        </View>

        <Text style={styles.docTitulo}>{etp.titulo}</Text>

        {etp.secoes.map((sec) => (
          <View key={sec.id} style={styles.secao}>
            <Text style={styles.secaoTitulo}>
              {`${sec.id}. ${sec.titulo}${sec.obrigatoria ? ' (obrigatória)' : ''}`}
            </Text>
            <Text style={styles.texto}>{sec.texto}</Text>

            {sec.id === '5' && sec.tabela && (
              <View style={styles.tabela}>
                <View style={styles.trHeader} fixed>
                  <Text style={[styles.td, { flex: 4 }]}>Item</Text>
                  <Text style={[styles.td, { flex: 1, borderRightWidth: 0 }]}>Qtd.</Text>
                </View>
                {sec.tabela.linhas.map((l, idx) => (
                  <View key={idx} style={styles.tr} wrap={false}>
                    <Text style={[styles.td, { flex: 4 }]}>{l.item}</Text>
                    <Text style={[styles.td, { flex: 1, borderRightWidth: 0 }]}>{String(l.quantidade)}</Text>
                  </View>
                ))}
              </View>
            )}

            {sec.id === '7' && sec.tabela && (
              <View style={styles.tabela}>
                <View style={styles.trHeader} fixed>
                  <Text style={[styles.td, { flex: 0.7 }]}>Item</Text>
                  <Text style={[styles.td, { flex: 3 }]}>Descrição</Text>
                  <Text style={[styles.td, { flex: 0.8 }]}>Qtd.</Text>
                  <Text style={[styles.td, { flex: 1.5 }]}>Valor unit.</Text>
                  <Text style={[styles.td, { flex: 1.5, borderRightWidth: 0 }]}>Valor total</Text>
                </View>
                {sec.tabela.linhas.map((l) => (
                  <View key={l.item} style={styles.tr} wrap={false}>
                    <Text style={[styles.td, { flex: 0.7 }]}>{String(l.item)}</Text>
                    <Text style={[styles.td, { flex: 3 }]}>{l.descricao}</Text>
                    <Text style={[styles.td, { flex: 0.8 }]}>{String(l.quantidade)}</Text>
                    <Text style={[styles.td, { flex: 1.5 }]}>{formatarMoeda(l.valorUnitario)}</Text>
                    <Text style={[styles.td, { flex: 1.5, borderRightWidth: 0 }]}>{formatarMoeda(l.valorTotal)}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}

        <Text
          style={styles.footer}
          fixed
          render={({ pageNumber, totalPages }) => `página ${pageNumber} de ${totalPages}`}
        />
      </Page>
    </Document>
  );
}
