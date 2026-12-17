import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { Campo, estilosDoCampo } from '@/componentes/Campo';
import { ErroDaApi } from '@/dados/api';
import { conferirNovaSenha, trocarSenha, type NovaSenha } from '@/dados/conta';
import { useSessao } from '@/ganchos/useSessao';
import { cores } from '@/tema';

const VAZIO: NovaSenha = { cpf: '', matricula: '', senha: '', repeticao: '' };

export default function TelaSenha() {
  const { entrar } = useSessao();
  const [form, setForm] = useState(VAZIO);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);

  function mudar(campo: Partial<NovaSenha>) {
    setForm((atual) => ({ ...atual, ...campo }));
    setErros((atual) => Object.fromEntries(Object.entries(atual).filter(([nome]) => !(nome in campo))));
  }

  async function enviar() {
    const achados = conferirNovaSenha(form);
    setErros(achados);
    if (Object.keys(achados).length > 0) return;

    setEnviando(true);
    try {
      await trocarSenha(form);
    } catch (falha) {
      setErros(falha instanceof ErroDaApi && Object.keys(falha.erros).length > 0 ? falha.erros : { geral: (falha as Error).message });
      setEnviando(false);
      return;
    }
    Alert.alert('Senha trocada', 'A nova senha já está valendo.');
    try {
      await entrar(form.cpf, form.senha);
      router.dismissTo('/');
    } catch {
      router.dismissTo('/entrar');
    }
  }

  const gerais = Object.entries(erros).filter(([campo]) => !(campo in VAZIO)).map(([, texto]) => texto);

  return (
    <ScrollView style={{ backgroundColor: cores.fundo }} contentContainerStyle={estilos.tela} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Text style={estilosDoCampo.ajuda}>Informe o CPF e a matrícula do cadastro e escolha uma senha nova.</Text>

      <Campo rotulo="CPF" value={form.cpf} onChangeText={(cpf) => mudar({ cpf })} keyboardType="number-pad" maxLength={14} erro={erros.cpf} />
      <Campo rotulo="Matrícula" value={form.matricula} onChangeText={(matricula) => mudar({ matricula })} maxLength={20} ajuda="Não sabe a matrícula? Fale com o RH." erro={erros.matricula} />
      <Campo rotulo="Nova senha" value={form.senha} onChangeText={(senha) => mudar({ senha })} secureTextEntry autoCapitalize="none" autoComplete="new-password" ajuda="Pelo menos 8 caracteres." erro={erros.senha} />
      <Campo rotulo="Repita a nova senha" value={form.repeticao} onChangeText={(repeticao) => mudar({ repeticao })} secureTextEntry autoCapitalize="none" autoComplete="new-password" erro={erros.repeticao} />

      {gerais.map((texto) => (
        <Text key={texto} style={estilosDoCampo.erro}>
          {texto}
        </Text>
      ))}

      <Pressable style={[estilos.botao, enviando && { opacity: 0.6 }]} onPress={enviar} disabled={enviando}>
        <Text style={estilos.botaoTexto}>{enviando ? 'Trocando…' : 'Trocar a senha'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { padding: 20, paddingBottom: 40 },
  botao: { backgroundColor: cores.azul, borderRadius: 10, alignItems: 'center', padding: 14, marginTop: 20 },
  botaoTexto: { color: cores.branco, fontWeight: '700', fontSize: 16 },
});
