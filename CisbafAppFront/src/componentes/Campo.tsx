import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { cores } from '@/tema';

export function Campo({ rotulo, erro, ajuda, ...props }: { rotulo: string; erro?: string; ajuda?: string } & TextInputProps) {
  return (
    <View>
      <Text style={estilosDoCampo.rotulo}>{rotulo}</Text>
      <TextInput style={estilosDoCampo.campo} accessibilityLabel={rotulo} {...props} />
      {!!ajuda && <Text style={estilosDoCampo.ajuda}>{ajuda}</Text>}
      {!!erro && <Text style={estilosDoCampo.erro}>{erro}</Text>}
    </View>
  );
}

export const estilosDoCampo = StyleSheet.create({
  rotulo: { fontWeight: '600', color: cores.texto, marginTop: 14, marginBottom: 6 },
  campo: { backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 10, padding: 12, fontSize: 16, color: cores.texto },
  ajuda: { fontSize: 13, color: cores.suave, marginTop: 4 },
  erro: { color: '#a3262a', marginTop: 8 },
});
