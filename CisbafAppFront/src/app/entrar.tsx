import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import { useSessao } from '@/ganchos/useSessao';
import { cores } from '@/tema';

export default function TelaEntrar() {
  const { entrar } = useSessao();
  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (!cpf.trim() || !senha) {
      setErro('Informe o CPF e a senha.');
      return;
    }
    setErro('');
    setEnviando(true);
    try {
      await entrar(cpf, senha);
      if (router.canGoBack()) router.back();
      else router.replace('/');
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível entrar.');
      setEnviando(false);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: cores.fundo }} contentContainerStyle={estilos.tela} keyboardShouldPersistTaps="handled">
      <Text style={estilos.ajuda}>Área do colaborador do CISBAF.</Text>
      <Text style={estilos.rotulo}>CPF</Text>
      <TextInput style={estilos.campo} value={cpf} onChangeText={setCpf} keyboardType="number-pad" maxLength={14} autoComplete="username" accessibilityLabel="CPF" />
      <Text style={estilos.rotulo}>Senha</Text>
      <TextInput style={estilos.campo} value={senha} onChangeText={setSenha} secureTextEntry autoCapitalize="none" autoComplete="current-password" onSubmitEditing={enviar} accessibilityLabel="Senha" />
      {!!erro && <Text style={estilos.erro}>{erro}</Text>}
      <Pressable style={[estilos.botao, enviando && { opacity: 0.6 }]} onPress={enviar} disabled={enviando}>
        <Text style={estilos.botaoTexto}>{enviando ? 'Entrando…' : 'Entrar'}</Text>
      </Pressable>
      <Pressable style={estilos.criar} onPress={() => router.push('/senha')}>
        <Text style={estilos.criarTexto}>Esqueci a senha</Text>
      </Pressable>
      <Pressable style={estilos.criar} onPress={() => router.push('/cadastro')}>
        <Text style={estilos.criarTexto}>Criar conta</Text>
      </Pressable>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { padding: 20 },
  ajuda: { color: cores.suave, marginBottom: 8 },
  rotulo: { fontWeight: '600', color: cores.texto, marginTop: 14, marginBottom: 6 },
  campo: { backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 10, padding: 12, fontSize: 16, color: cores.texto },
  erro: { color: '#a3262a', marginTop: 14 },
  botao: { backgroundColor: cores.azul, borderRadius: 10, alignItems: 'center', padding: 14, marginTop: 20 },
  botaoTexto: { color: cores.branco, fontWeight: '700', fontSize: 16 },
  criar: { alignItems: 'center', padding: 12, marginTop: 6 },
  criarTexto: { color: cores.azul, fontWeight: '600' },
});
