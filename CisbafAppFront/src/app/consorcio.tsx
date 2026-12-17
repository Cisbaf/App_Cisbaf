import { ScrollView } from 'react-native';

import { CONSORCIO } from '@/atalhos';
import { GradeAtalhos } from '@/componentes/GradeAtalhos';
import { cores } from '@/tema';

export default function TelaConsorcio() {
  return (
    <ScrollView style={{ backgroundColor: cores.fundo }} contentContainerStyle={{ padding: 14 }}>
      <GradeAtalhos atalhos={CONSORCIO} />
    </ScrollView>
  );
}
