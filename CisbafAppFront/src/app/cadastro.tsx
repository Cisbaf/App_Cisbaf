import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { Campo } from '@/componentes/Campo';
import { ErroDaApi } from '@/dados/api';
import { buscarSetores, cadastrar, conferir, VAZIO, type Erros, type Formulario, type Setor } from '@/dados/cadastro';
import { useSessao } from '@/ganchos/useSessao';
import { cores } from '@/tema';

export default function TelaCadastro() {
  const { entrar } = useSessao();
  const [form, setForm] = useState(VAZIO);
  const [erros, setErros] = useState<Erros>({});
  const [enviando, setEnviando] = useState(false);
  const [setores, setSetores] = useState<Setor[] | null>(null);
  const [semSetores, setSemSetores] = useState('');
  const [abrirSetores, setAbrirSetores] = useState(false);

  // Cada toque em "tentar de novo" muda o número e busca outra vez
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    buscarSetores()
      .then((lista) => {
        setSetores(lista);
        setSemSetores('');
      })
      .catch((falha: Error) => setSemSetores(falha.message));
  }, [tentativa]);

  function mudar(campo: Partial<Formulario>) {
    setForm((atual) => ({ ...atual, ...campo }));
    // O aviso do campo some quando a pessoa mexe nele
    setErros((atual) => Object.fromEntries(Object.entries(atual).filter(([nome]) => !(nome in campo))));
  }

  async function enviar() {
    const achados = conferir(form);
    setErros(achados);
    if (Object.keys(achados).length > 0) return;

    setEnviando(true);
    try {
      await cadastrar(form);
    } catch (falha) {
      setErros(falha instanceof ErroDaApi && Object.keys(falha.erros).length > 0 ? falha.erros : { geral: (falha as Error).message });
      setEnviando(false);
      return;
    }
    // A conta já existe: se só o login falhar, a pessoa entra pela tela de entrar
    try {
      await entrar(form.cpf, form.senha);
      router.dismissTo('/');
    } catch {
      router.dismissTo('/entrar');
    }
  }

  const escolhido = setores?.find((setor) => setor.id === form.setorId);
  // Erros que não são de um campo desta tela: limite de tentativas, sem conexão...
  const gerais = Object.entries(erros).filter(([campo]) => !(campo in VAZIO)).map(([, texto]) => texto);

  return (
    <ScrollView style={{ backgroundColor: cores.fundo }} contentContainerStyle={estilos.tela} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Text style={estilos.ajuda}>Cadastro para colaboradores do CISBAF.</Text>

      <Campo rotulo="Nome completo" value={form.nome} onChangeText={(nome) => mudar({ nome })} autoComplete="name" autoCapitalize="words" maxLength={150} erro={erros.nome} />

      <Text style={estilos.rotulo}>Setor</Text>
      <Pressable style={estilos.campo} onPress={() => setAbrirSetores(!abrirSetores)} accessibilityRole="button">
        <Text style={escolhido ? estilos.opcaoTexto : estilos.vazio}>{escolhido?.nome ?? 'Escolha o setor'} ▾</Text>
      </Pressable>
      {abrirSetores && (
        <View style={estilos.lista}>
          {setores?.length === 0 && <Text style={estilos.opcao}>Nenhum setor cadastrado ainda.</Text>}
          {setores?.map((setor) => (
            <Pressable
              key={setor.id}
              style={({ pressed }) => [estilos.opcao, pressed && { backgroundColor: cores.azulClaro }]}
              onPress={() => {
                mudar({ setorId: setor.id });
                setAbrirSetores(false);
              }}>
              <Text style={estilos.opcaoTexto}>{setor.nome}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {!!semSetores && (
        <Pressable onPress={() => setTentativa(tentativa + 1)}>
          <Text style={estilos.erro}>{semSetores} Toque para tentar de novo.</Text>
        </Pressable>
      )}
      {!!erros.setorId && <Text style={estilos.erro}>{erros.setorId}</Text>}

      <Campo rotulo="Matrícula" value={form.matricula} onChangeText={(matricula) => mudar({ matricula })} maxLength={20} ajuda="Não sabe a matrícula? Fale com o RH." erro={erros.matricula} />
      <Campo rotulo="CPF" value={form.cpf} onChangeText={(cpf) => mudar({ cpf })} keyboardType="number-pad" maxLength={14} erro={erros.cpf} />
      <Campo rotulo="Senha" value={form.senha} onChangeText={(senha) => mudar({ senha })} secureTextEntry autoCapitalize="none" autoComplete="new-password" ajuda="Pelo menos 8 caracteres." erro={erros.senha} />
      <Campo rotulo="Repita a senha" value={form.repeticao} onChangeText={(repeticao) => mudar({ repeticao })} secureTextEntry autoCapitalize="none" autoComplete="new-password" erro={erros.repeticao} />

      <View style={estilos.aceite}>
        <Switch value={form.aceitouTermos} onValueChange={(aceitouTermos) => mudar({ aceitouTermos })} accessibilityLabel="Aceito os termos de uso e a política de privacidade" />
        <Text style={estilos.aceiteTexto}>
          Li e aceito os{' '}
          <Text style={estilos.link} onPress={() => router.push('/termos')}>
            termos de uso e a política de privacidade
          </Text>
          .
        </Text>
      </View>
      {!!erros.aceitouTermos && <Text style={estilos.erro}>{erros.aceitouTermos}</Text>}

      {gerais.map((texto) => (
        <Text key={texto} style={estilos.erro}>
          {texto}
        </Text>
      ))}

      <Pressable style={[estilos.botao, enviando && { opacity: 0.6 }]} onPress={enviar} disabled={enviando}>
        <Text style={estilos.botaoTexto}>{enviando ? 'Criando…' : 'Criar conta'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { padding: 20, paddingBottom: 40 },
  rotulo: { fontWeight: '600', color: cores.texto, marginTop: 14, marginBottom: 6 },
  campo: { backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 10, padding: 12, fontSize: 16, color: cores.texto },
  vazio: { fontSize: 16, color: cores.suave },
  lista: { backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 10, marginTop: 6 },
  opcao: { padding: 12 },
  opcaoTexto: { fontSize: 16, color: cores.texto },
  ajuda: { fontSize: 13, color: cores.suave, marginTop: 4 },
  erro: { color: '#a3262a', marginTop: 8 },
  aceite: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 20 },
  aceiteTexto: { flex: 1, color: cores.texto, lineHeight: 20 },
  link: { color: cores.azul, fontWeight: '600', textDecorationLine: 'underline' },
  botao: { backgroundColor: cores.azul, borderRadius: 10, alignItems: 'center', padding: 14, marginTop: 20 },
  botaoTexto: { color: cores.branco, fontWeight: '700', fontSize: 16 },
});
