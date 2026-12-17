import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { AvisoSalvo } from '@/componentes/AvisoSalvo';
import { CartaoProcesso } from '@/componentes/CartaoProcesso';
import { useProcessos } from '@/ganchos/useProcessos';
import { cores } from '@/tema';

const FILTROS = ['Vigentes', 'Encerrados'] as const;

export default function TelaProcessos() {
  const { estado, tentarDeNovo } = useProcessos();
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]>('Vigentes');

  if (estado.situacao === 'carregando') return <ActivityIndicator color={cores.azul} style={estilos.carregando} />;

  if (estado.situacao === 'erro') {
    return (
      <View style={estilos.erro}>
        <Text>Não foi possível carregar os processos.</Text>
        {__DEV__ && <Text style={estilos.detalhe}>{estado.mensagem}</Text>}
        <Pressable style={estilos.botao} onPress={tentarDeNovo}>
          <Text style={estilos.botaoTexto}>Tentar de novo</Text>
        </Pressable>
      </View>
    );
  }

  const lista = estado.processos
    .filter((p) => (p.situacao === 'Encerrado') === (filtro === 'Encerrados'))
    .sort((a, b) => (b.inicioInscricao ?? '').localeCompare(a.inicioInscricao ?? ''));

  return (
    <FlatList
      style={{ backgroundColor: cores.fundo }}
      contentContainerStyle={{ padding: 14 }}
      data={lista}
      keyExtractor={(processo) => String(processo.id)}
      renderItem={({ item }) => (
        <Pressable style={({ pressed }) => pressed && { opacity: 0.6 }} onPress={() => router.push({ pathname: '/processo/[id]', params: { id: String(item.id) } })}>
          <CartaoProcesso processo={item} />
        </Pressable>
      )}
      ListHeaderComponent={
        <View>
          {estado.salvo && <AvisoSalvo tentarDeNovo={tentarDeNovo} />}
          <View style={estilos.filtros}>
            {FILTROS.map((nome) => (
              <Pressable key={nome} style={[estilos.filtro, filtro === nome && estilos.filtroAtivo]} onPress={() => setFiltro(nome)}>
                <Text style={[estilos.filtroTexto, filtro === nome && estilos.filtroTextoAtivo]}>{nome}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      }
      ListEmptyComponent={<Text style={estilos.vazio}>Nenhum processo aqui.</Text>}
    />
  );
}

const estilos = StyleSheet.create({
  carregando: { paddingVertical: 32 },
  erro: { alignItems: 'center', gap: 10, padding: 20 },
  detalhe: { fontSize: 12, color: cores.suave, textAlign: 'center' },
  botao: { borderWidth: 1.5, borderColor: cores.azul, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 10 },
  botaoTexto: { color: cores.azul, fontWeight: '600' },
  filtros: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  filtro: { flex: 1, alignItems: 'center', borderWidth: 1.5, borderColor: cores.azul, borderRadius: 10, padding: 9 },
  filtroAtivo: { backgroundColor: cores.azul },
  filtroTexto: { color: cores.azul, fontWeight: '600' },
  filtroTextoAtivo: { color: cores.branco },
  vazio: { textAlign: 'center', color: cores.suave, paddingVertical: 24 },
});
