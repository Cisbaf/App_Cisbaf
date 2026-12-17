import { Stack, useLocalSearchParams } from 'expo-router';

import { Site } from '@/componentes/Site';

export default function TelaSite() {
  const { endereco, titulo } = useLocalSearchParams<{ endereco: string; titulo?: string }>();
  if (!/^https?:\/\//i.test(endereco)) return null;
  return (
    <>
      <Stack.Screen options={{ title: titulo ?? '' }} />
      <Site endereco={endereco} />
    </>
  );
}
