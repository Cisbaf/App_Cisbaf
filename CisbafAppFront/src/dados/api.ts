import Constants from 'expo-constants';

/** Em desenvolvimento a API está no mesmo computador do Expo; publicado, vem de EXPO_PUBLIC_API_URL. */
export function enderecoDaApi(fixo = process.env.EXPO_PUBLIC_API_URL, expo = Constants.expoConfig?.hostUri) {
  if (fixo) return fixo.replace(/\/$/, '');
  const maquina = expo?.split(':')[0];
  return `http://${maquina || 'localhost'}:8090`;
}

/** status 0 quando nem chegou a falar com a API. erros tem uma mensagem por campo. */
export class ErroDaApi extends Error {
  status: number;
  erros: Record<string, string>;

  constructor(status: number, erros: Record<string, string> = {}) {
    super(Object.values(erros)[0] ?? 'Não foi possível falar com o servidor.');
    this.status = status;
    this.erros = erros;
  }
}

type Pedido = { metodo?: 'GET' | 'POST' | 'DELETE'; corpo?: unknown; token?: string };

export async function pedir<T>(rota: string, { metodo = 'GET', corpo, token }: Pedido = {}): Promise<T> {
  const cabecalhos: Record<string, string> = {};
  if (corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';
  if (token) cabecalhos.Authorization = `Bearer ${token}`;

  const desistir = new AbortController();
  const prazo = setTimeout(() => desistir.abort(), 10_000);
  let resposta: Response;
  try {
    resposta = await fetch(enderecoDaApi() + rota, {
      method: metodo,
      headers: cabecalhos,
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal: desistir.signal,
    });
  } catch {
    throw new ErroDaApi(0, { rede: 'Sem conexão com o servidor.' });
  } finally {
    clearTimeout(prazo);
  }

  const texto = await resposta.text();
  let dados: unknown;
  try {
    dados = texto ? JSON.parse(texto) : undefined;
  } catch {
    dados = undefined;
  }
  if (!resposta.ok) throw new ErroDaApi(resposta.status, (dados as { erros?: Record<string, string> })?.erros);
  return dados as T;
}
