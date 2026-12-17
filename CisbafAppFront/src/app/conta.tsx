import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { excluirConta } from '@/dados/conta';
import { useSessao } from '@/ganchos/useSessao';
import { cores } from '@/tema';

export default function TelaConta() {
  const { carregando, sessao, sair } = useSessao();
  const [confirmando, setConfirmando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState('');
  if (carregando) return null;
  if (!sessao) return <Redirect href="/entrar" />;

  const { token } = sessao;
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

  async function excluir() {
    setErro('');
    setExcluindo(true);
    try {
      await excluirConta(token);
    } catch (falha) {
      setErro((falha as Error).message);
      setExcluindo(false);
      return;
    }
    Alert.alert('Conta excluída', 'Os seus dados foram apagados.');
    await encerrar();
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

      {!confirmando ? (
        <Pressable style={estilos.excluir} onPress={() => setConfirmando(true)}>
          <Text style={estilos.excluirTexto}>Excluir minha conta</Text>
        </Pressable>
      ) : (
        <View style={estilos.aviso}>
          <Text style={estilos.avisoTexto}>Os seus dados serão apagados e não dá para desfazer. Para voltar, é preciso se cadastrar de novo.</Text>
          {!!erro && <Text style={estilos.excluirTexto}>{erro}</Text>}
          <Pressable style={[estilos.confirmar, excluindo && { opacity: 0.6 }]} onPress={excluir} disabled={excluindo}>
            <Text style={estilos.confirmarTexto}>{excluindo ? 'Excluindo…' : 'Sim, excluir'}</Text>
          </Pressable>
          <Pressable style={estilos.excluir} onPress={() => setConfirmando(false)} disabled={excluindo}>
            <Text style={estilos.sairTexto}>Cancelar</Text>
          </Pressable>
        </View>
      )}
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
  excluir: { alignItems: 'center', padding: 14, marginTop: 8 },
  excluirTexto: { color: '#a3262a', fontWeight: '600' },
  aviso: { borderWidth: 1, borderColor: '#a3262a', borderRadius: 10, padding: 14, marginTop: 16 },
  avisoTexto: { color: cores.texto, lineHeight: 20, marginBottom: 10 },
  confirmar: { backgroundColor: '#a3262a', borderRadius: 10, alignItems: 'center', padding: 12 },
  confirmarTexto: { color: cores.branco, fontWeight: '700' },
});
