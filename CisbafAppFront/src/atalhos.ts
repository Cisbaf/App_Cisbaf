import type { SymbolViewProps } from 'expo-symbols';

export type Atalho = { titulo: string; icone: SymbolViewProps['name'] } & ({ tela: '/processos' | '/consorcio' } | { endereco: string });

export const PUBLICO: Atalho[] = [
  { titulo: 'Processos Seletivos', icone: { ios: 'doc.text', android: 'assignment', web: 'assignment' }, tela: '/processos' },
  { titulo: 'Cópia de Boletim SAMU', icone: { ios: 'doc', android: 'description', web: 'description' }, endereco: 'https://atendimentocrur.cisbaf.org.br/' },
  { titulo: 'Marque Fácil', icone: { ios: 'calendar', android: 'event_available', web: 'event_available' }, endereco: 'https://marquefacilmf.cisbaf.org.br/' },
  { titulo: 'NEP Cursos', icone: { ios: 'graduationcap', android: 'school', web: 'school' }, endereco: 'https://cursosonline.nep.cisbaf.org.br/' },
  { titulo: 'Requerimentos e Ouvidoria', icone: { ios: 'bubble.left', android: 'forum', web: 'forum' }, endereco: 'https://protocolo.cisbaf.org.br/' },
  { titulo: 'Observatório', icone: { ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' }, endereco: 'https://observatorio.cisbaf.org.br/public/observatorio/' },
  { titulo: 'Licitações', icone: { ios: 'hammer', android: 'gavel', web: 'gavel' }, endereco: 'https://cisbaf.org.br/licitacoes/' },
  { titulo: 'Transparência', icone: { ios: 'magnifyingglass', android: 'search', web: 'search' }, endereco: 'https://webapp1-cisbaf.cidade360.cloud/pronimtb/index.asp' },
  { titulo: 'Portarias e Publicações', icone: { ios: 'newspaper', android: 'article', web: 'article' }, endereco: 'https://cisbaf.org.br/portarias-resolucoes-e-publicacoes-internas/' },
  { titulo: 'O Consórcio', icone: { ios: 'building.2', android: 'apartment', web: 'apartment' }, tela: '/consorcio' },
];

export const CONSORCIO: Atalho[] = [
  { titulo: 'Quem somos', icone: { ios: 'person.2', android: 'groups', web: 'groups' }, endereco: 'https://cisbaf.org.br/quem-somos/' },
  { titulo: 'Municípios consorciados', icone: { ios: 'map', android: 'map', web: 'map' }, endereco: 'https://cisbaf.org.br/municipios-consorciados/' },
  { titulo: 'Localização', icone: { ios: 'mappin', android: 'location_on', web: 'location_on' }, endereco: 'https://cisbaf.org.br/localizacao/' },
];
