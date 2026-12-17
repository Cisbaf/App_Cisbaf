import { ScrollView } from 'react-native';

import { GradeAtalhos } from '@/componentes/GradeAtalhos';
import { useAtalhos } from '@/ganchos/useAtalhos';
import { cores } from '@/tema';

export default function TelaConsorcio() {
  const { consorcio } = useAtalhos();

  return (
    <ScrollView style={{ backgroundColor: cores.fundo }} contentContainerStyle={{ padding: 14 }}>
      <GradeAtalhos atalhos={consorcio} />
    </ScrollView>
  );
}
