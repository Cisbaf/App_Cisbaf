import { StyleSheet, Text, View } from 'react-native';

import type { Processo } from '@/dados/processos';
import { diaMesAno } from '@/datas';
import { cores } from '@/tema';

export function CartaoProcesso({ processo }: { processo: Processo }) {
  const encerrado = processo.situacao === 'Encerrado';
  const { inicioInscricao, fimInscricao } = processo;

  return (
    <View style={estilos.cartao}>
      <Text style={estilos.titulo}>{processo.titulo}</Text>
      {processo.situacao !== '' && <Text style={[estilos.selo, encerrado && estilos.seloEncerrado]}>{processo.situacao}</Text>}
      {!!inicioInscricao && !!fimInscricao && (
        <Text style={estilos.data}>
          Inscrições: {diaMesAno(inicioInscricao)} a {diaMesAno(fimInscricao)}
        </Text>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: { backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 10, padding: 14, marginBottom: 10, gap: 8 },
  titulo: { fontSize: 15, fontWeight: '700', color: cores.texto },
  selo: { alignSelf: 'flex-start', overflow: 'hidden', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 2, fontSize: 11, fontWeight: '700', backgroundColor: '#e3f4e6', color: '#1e6b30' },
  seloEncerrado: { backgroundColor: cores.linha, color: cores.suave },
  data: { fontSize: 12, color: cores.suave },
});
