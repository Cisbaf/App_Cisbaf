/** status 0 quando nem chegou a falar com a API. */
export class ErroDaApi extends Error {
  status: number;
  erros: Record<string, string>;

  constructor(status: number, erros: Record<string, string> = {}) {
    super(Object.values(erros)[0] ?? 'Não foi possível falar com o servidor.');
    this.status = status;
    this.erros = erros;
  }
}

// Fica só enquanto a aba está aberta
const CHAVE = 'token';

export const lerToken = () => sessionStorage.getItem(CHAVE);
export const guardarToken = (token: string) => sessionStorage.setItem(CHAVE, token);
export const apagarToken = () => sessionStorage.removeItem(CHAVE);

type Pedido = { metodo?: 'GET' | 'POST' | 'PUT' | 'DELETE'; corpo?: unknown; token?: string | null };

export async function pedir<T>(rota: string, { metodo = 'GET', corpo, token = lerToken() }: Pedido = {}): Promise<T> {
  const cabecalhos: Record<string, string> = {};
  if (corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';
  if (token) cabecalhos.Authorization = `Bearer ${token}`;

  let resposta: Response;
  try {
    resposta = await fetch(rota, { method: metodo, headers: cabecalhos, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
  } catch {
    throw new ErroDaApi(0, { rede: 'Sem conexão com o servidor.' });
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

/** Devolve o token só se a conta for de administrador. */
export async function entrarComoAdmin(cpf: string, senha: string) {
  const { token } = await pedir<{ token: string }>('/api/login', { metodo: 'POST', corpo: { cpf, senha }, token: null });
  try {
    await pedir('/api/admin/colaboradores?tamanho=1', { token });
  } catch (falha) {
    if (falha instanceof ErroDaApi && falha.status === 403) throw new ErroDaApi(403, { login: 'Essa conta não é de administrador.' });
    throw falha;
  }
  return token;
}
