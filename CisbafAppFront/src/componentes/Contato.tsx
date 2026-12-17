import type { ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { cores } from '@/tema';

function abrir(endereco: string) {
  Linking.openURL(endereco).catch((erro) => console.warn('não abriu:', endereco, erro));
}

function Item({ titulo, link, children }: { titulo: string; link?: string; children: ReactNode }) {
  return (
    <Pressable style={({ pressed }) => [estilos.item, pressed && { opacity: 0.6 }]} disabled={!link} onPress={() => link && abrir(link)}>
      <Text style={estilos.titulo}>{titulo}</Text>
      <Text style={[estilos.texto, !!link && estilos.toque]}>{children}</Text>
    </Pressable>
  );
}

export function Contato() {
  return (
    <View>
      <Item titulo="Endereço" link="https://maps.app.goo.gl/XXZEn3L8rwe5pgG19">
        {'Av. Governador Roberto da Silveira 2.012 - Posse\nNova Iguaçu - RJ, CEP 26020-740'}
      </Item>
      <Item titulo="Horário de atendimento">Segunda a sexta, das 9h às 17h</Item>
      <Item titulo="Telefone" link="tel:+552131020460">
        (21) 3102-0460
      </Item>
      <Item titulo="Telefone" link="tel:+552131021067">
        (21) 3102-1067
      </Item>
      <Item titulo="E-mail" link="mailto:cisbaf@cisbaf.org.br">
        cisbaf@cisbaf.org.br
      </Item>
    </View>
  );
}

const estilos = StyleSheet.create({
  item: { backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.linha, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, marginBottom: 8, gap: 2 },
  titulo: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', color: cores.azul },
  texto: { fontSize: 13, lineHeight: 19, color: cores.texto },
  toque: { textDecorationLine: 'underline' },
});
