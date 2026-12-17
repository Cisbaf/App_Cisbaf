import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Atalho } from '@/atalhos';
import { cores } from '@/tema';

function abrir(atalho: Atalho) {
  if ('tela' in atalho) router.push(atalho.tela);
  else router.push({ pathname: '/site', params: { endereco: atalho.endereco, titulo: atalho.titulo } });
}

export function GradeAtalhos({ atalhos }: { atalhos: Atalho[] }) {
  return (
    <View style={estilos.grade}>
      {atalhos.map((atalho) => (
        <Pressable key={atalho.titulo} style={({ pressed }) => [estilos.botao, pressed && { opacity: 0.6 }]} onPress={() => abrir(atalho)}>
          <SymbolView name={atalho.icone} size={28} tintColor={cores.azul} />
          <Text style={estilos.texto}>{atalho.titulo}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  botao: { width: '48.5%', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 16 },
  texto: { fontSize: 13, fontWeight: '600', color: cores.texto, textAlign: 'center' },
});
