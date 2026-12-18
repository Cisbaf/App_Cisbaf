export type Botao = {
  id: number;
  titulo: string;
  iconeIos: string;
  iconeAndroid: string;
  tela: string | null;
  endereco: string | null;
  grupo: string | null;
  somenteColaborador: boolean;
  ordem: number;
};

export type Local = 'publico' | 'consorcio' | 'colaborador';

export const LOCAIS: Record<Local, string> = {
  publico: 'Tela inicial (todos)',
  consorcio: 'Dentro de O Consórcio',
  colaborador: 'Área do colaborador',
};

/** Telas do próprio app que um botão pode abrir. */
export const TELAS: Record<string, string> = { processos: 'Processos Seletivos', consorcio: 'O Consórcio' };

// Cada ícone tem um nome no iPhone e outro no Android
export const ICONES: { nome: string; ios: string; android: string }[] = [
  { nome: 'Documento', ios: 'doc', android: 'description' },
  { nome: 'Prancheta', ios: 'doc.text', android: 'assignment' },
  { nome: 'Calendário', ios: 'calendar', android: 'event_available' },
  { nome: 'Cursos', ios: 'graduationcap', android: 'school' },
  { nome: 'Conversa', ios: 'bubble.left', android: 'forum' },
  { nome: 'Atendimento', ios: 'bubble.left.and.bubble.right', android: 'support_agent' },
  { nome: 'Gráfico', ios: 'chart.bar', android: 'bar_chart' },
  { nome: 'Martelo', ios: 'hammer', android: 'gavel' },
  { nome: 'Lupa', ios: 'magnifyingglass', android: 'search' },
  { nome: 'Jornal', ios: 'newspaper', android: 'article' },
  { nome: 'Prédio', ios: 'building.2', android: 'apartment' },
  { nome: 'Ambulância', ios: 'cross.case', android: 'ambulance' },
  { nome: 'Troca', ios: 'arrow.left.arrow.right', android: 'swap_horiz' },
  { nome: 'Crachá', ios: 'person.text.rectangle', android: 'badge' },
  { nome: 'Escudo', ios: 'shield', android: 'shield' },
];

export type Formulario = {
  titulo: string;
  icone: string;
  local: Local;
  tela: string;
  endereco: string;
  ordem: string;
};

export const VAZIO: Formulario = { titulo: '', icone: 'doc|description', local: 'publico', tela: '', endereco: '', ordem: '' };

export const chaveDoIcone = (ios: string, android: string) => `${ios}|${android}`;

export function localDe(botao: Pick<Botao, 'grupo' | 'somenteColaborador'>): Local {
  if (botao.somenteColaborador) return 'colaborador';
  return botao.grupo === 'consorcio' ? 'consorcio' : 'publico';
}

export function paraFormulario(botao: Botao): Formulario {
  return {
    titulo: botao.titulo,
    icone: chaveDoIcone(botao.iconeIos, botao.iconeAndroid),
    local: localDe(botao),
    tela: botao.tela ?? '',
    endereco: botao.endereco ?? '',
    ordem: String(botao.ordem),
  };
}

export function paraPedido({ titulo, icone, local, tela, endereco, ordem }: Formulario) {
  const [iconeIos, iconeAndroid] = icone.split('|');
  return {
    titulo,
    iconeIos,
    iconeAndroid,
    tela: tela || null,
    // Escolhida uma tela do app, o endereço digitado não vale
    endereco: tela ? null : endereco.trim() || null,
    grupo: local === 'consorcio' ? 'consorcio' : null,
    somenteColaborador: local === 'colaborador',
    ordem: ordem.trim() ? Number(ordem) : null,
  };
}
