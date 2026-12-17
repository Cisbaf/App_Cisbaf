import { ScrollView, StyleSheet, Text } from 'react-native';

import { cores } from '@/tema';

// Texto provisório: falta o jurídico do CISBAF escrever os termos e a política
const SECOES = [
  ['Quem pode usar', 'A conta é só para colaboradores do CISBAF. O acesso pode ser bloqueado, e quem for bloqueado pode contestar pelo RH.'],
  ['O que guardamos', 'Nome, setor, matrícula, CPF, a senha embaralhada (ninguém consegue lê-la) e a data deste aceite.'],
  ['Para quê', 'Para saber que você é colaborador e liberar os atalhos de trabalho.'],
  ['Seus direitos', 'Você vê os seus dados em Minha conta e pode pedir correção ou a exclusão da conta. Ao excluir, os dados são apagados. De uma conta bloqueada ficam só o CPF e a matrícula, para impedir um novo cadastro.'],
  ['Contato', 'cisbaf@cisbaf.org.br'],
];

export default function TelaTermos() {
  return (
    <ScrollView style={{ backgroundColor: cores.fundo }} contentContainerStyle={{ padding: 20 }}>
      <Text style={estilos.aviso}>Texto provisório, ainda sem a revisão do jurídico.</Text>
      {SECOES.flatMap(([titulo, texto]) => [
        <Text key={titulo} style={estilos.titulo}>
          {titulo}
        </Text>,
        <Text key={`${titulo}-texto`} style={estilos.texto}>
          {texto}
        </Text>,
      ])}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  aviso: { backgroundColor: '#fff6d6', color: cores.texto, borderRadius: 8, padding: 10 },
  titulo: { fontSize: 16, fontWeight: '700', color: cores.azul, marginTop: 18, marginBottom: 4 },
  texto: { color: cores.texto, lineHeight: 21 },
});
