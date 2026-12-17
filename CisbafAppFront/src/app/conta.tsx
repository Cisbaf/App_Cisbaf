import { Redirect, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useSessao } from '@/ganchos/useSessao';
import { cores } from '@/tema';

export default function TelaConta() {
  const { carregando, sessao, sair } = useSessao();
  if (carregando) return null;
  if (!sessao) return <Redirect href="/entrar" />;

  const { nome, setor, matricula, cpf } = sessao.conta;
  const dados = [
    ['Nome', nome],
    ['Setor', setor ?? '—'],
    ['Matrícula', matricula],
    ['CPF', cpf],
  ];

  async function encerrar() {
    router.dismissTo('/');
    await sair();
  }

  return (
    <ScrollView style={{ backgroundColor: cores.fundo }} contentContainerStyle={{ padding: 20 }}>
      <Text style={estilos.titulo}>Meus dados</Text>
      <View style={estilos.cartao}>
        {dados.map(([rotulo, valor]) => (
          <View key={rotulo} style={estilos.linha}>
            <Text style={estilos.rotulo}>{rotulo}</Text>
            <Text style={estilos.valor}>{valor}</Text>
          </View>
        ))}
      </View>
      <Text style={estilos.correcao}>Algum dado errado? Peça a correção ao RH.</Text>
      <Pressable style={({ pressed }) => [estilos.sair, pressed && { opacity: 0.6 }]} onPress={encerrar}>
        <Text style={estilos.sairTexto}>Sair</Text>
      </Pressable>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  titulo: { fontSize: 18, fontWeight: '700', color: cores.azul, marginBottom: 12 },
  cartao: { backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 10, paddingHorizontal: 14 },
  linha: { paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: cores.linha },
  rotulo: { fontSize: 12, color: cores.suave },
  valor: { fontSize: 16, color: cores.texto, marginTop: 2 },
  sair: { borderWidth: 1.5, borderColor: cores.azul, borderRadius: 10, alignItems: 'center', padding: 12, marginTop: 20 },
  sairTexto: { color: cores.azul, fontWeight: '600' },
  correcao: { fontSize: 13, color: cores.suave, marginTop: 8 },
});
