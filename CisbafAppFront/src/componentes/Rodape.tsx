import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { cores } from '@/tema';

const PASTA = 'https://cisbaf.org.br/wp-content/uploads/2026/04/';

const PARCEIROS = [
  { nome: 'UNA-SUS', arquivo: 'unasus-removebg-preview.png' },
  { nome: 'Amil', arquivo: 'amil-jpg-1.jpg' },
  { nome: 'Fiocruz', arquivo: 'logo-fiocruz-removebg-preview.png' },
  { nome: 'RNCP', arquivo: 'rncp-removebg-preview.png' },
];

export function Rodape() {
  return (
    <View style={estilos.rodape}>
      <Text style={estilos.titulo}>Parceiros</Text>
      <View style={estilos.parceiros}>
        {PARCEIROS.map(({ nome, arquivo }) => (
          <Image key={nome} source={PASTA + arquivo} style={estilos.logo} contentFit="contain" accessibilityLabel={nome} />
        ))}
      </View>
      <Text style={estilos.texto}>{new Date().getFullYear()} © CISBAF – Consórcio Intermunicipal de Saúde da Baixada Fluminense</Text>
      <Text style={estilos.texto}>Desenvolvido por: TI – Setor de Desenvolvimento – CISBAF</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  rodape: { marginTop: 18, backgroundColor: cores.branco, borderTopWidth: 3, borderTopColor: cores.azul, paddingHorizontal: 14, paddingTop: 16, paddingBottom: 20, alignItems: 'center', gap: 6 },
  titulo: { fontSize: 11, color: cores.suave, textTransform: 'uppercase', letterSpacing: 1 },
  parceiros: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', marginTop: 4, marginBottom: 10 },
  logo: { width: 70, height: 34 },
  texto: { fontSize: 11, lineHeight: 16, color: cores.suave, textAlign: 'center' },
});
