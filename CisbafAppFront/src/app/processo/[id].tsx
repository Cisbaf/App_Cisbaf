import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AvisoSalvo } from '@/componentes/AvisoSalvo';
import { CartaoProcesso } from '@/componentes/CartaoProcesso';
import { Secao } from '@/componentes/Secao';
import { lerDocumentos } from '@/dados/documentos';
import { useProcessos } from '@/ganchos/useProcessos';
import { cores } from '@/tema';

const ARQUIVO = /\.(pdf|docx?|xlsx?|odt|ods|zip|rar|png|jpe?g)(\?|#|$)/i;

function abrir(link: string) {
  if (/^https?:/i.test(link) && !ARQUIVO.test(link)) router.push({ pathname: '/site', params: { endereco: link } });
  else Linking.openURL(link).catch((erro) => console.warn('não abriu o documento:', erro));
}

export default function TelaProcesso() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { estado, tentarDeNovo } = useProcessos();

  if (estado.situacao === 'carregando') return <ActivityIndicator color={cores.azul} style={estilos.centro} />;

  const processo = estado.situacao === 'pronto' ? estado.processos.find((p) => String(p.id) === id) : undefined;

  if (!processo) {
    return (
      <View style={estilos.centro}>
        <Text>Não foi possível abrir o processo.</Text>
        <Pressable onPress={tentarDeNovo}>
          <Text style={estilos.tentar}>Tentar de novo</Text>
        </Pressable>
      </View>
    );
  }

  const documentos = lerDocumentos(processo.documentos ?? '');

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={estilos.conteudo}>
      <View style={estilos.margem}>
        {estado.situacao === 'pronto' && estado.salvo && <AvisoSalvo tentarDeNovo={tentarDeNovo} />}
        <CartaoProcesso processo={processo} />
      </View>

      {!!processo.objeto && (
        <Secao titulo="Objeto">
          <Text style={estilos.texto}>{processo.objeto}</Text>
        </Secao>
      )}
      {!!processo.observacao && (
        <Secao titulo="Observação">
          <Text style={estilos.texto}>{processo.observacao}</Text>
        </Secao>
      )}
      <Secao titulo="Documentos">
        {documentos.length === 0 && <Text style={estilos.vazio}>Ainda não há documentos.</Text>}
        {documentos.map((documento, posicao) => (
          <Pressable key={posicao} style={({ pressed }) => [estilos.documento, pressed && { opacity: 0.6 }]} onPress={() => abrir(documento.link)}>
            <Text style={estilos.nome}>{documento.nome}</Text>
          </Pressable>
        ))}
      </Secao>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { backgroundColor: cores.fundo },
  conteudo: { paddingBottom: 32 },
  margem: { paddingHorizontal: 14, paddingTop: 14 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  tentar: { color: cores.azul, fontWeight: '600', padding: 10 },
  texto: { fontSize: 14, lineHeight: 21, color: cores.texto },
  vazio: { color: cores.suave },
  documento: { backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 10, padding: 14, marginBottom: 8 },
  nome: { color: cores.azul, fontWeight: '600', fontSize: 13 },
});
