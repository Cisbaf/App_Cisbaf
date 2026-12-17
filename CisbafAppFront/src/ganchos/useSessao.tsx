import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { abrirSessao, encerrarSessao, restaurarSessao, type Sessao } from '@/dados/sessao';

type Estado = {
  carregando: boolean;
  sessao: Sessao | null;
  entrar: (cpf: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
};

const Contexto = createContext<Estado | null>(null);

export function ProvedorDeSessao({ children }: { children: ReactNode }) {
  const [carregando, setCarregando] = useState(true);
  const [sessao, setSessao] = useState<Sessao | null>(null);

  useEffect(() => {
    restaurarSessao()
      .then(setSessao)
      .catch(() => setSessao(null))
      .finally(() => setCarregando(false));
  }, []);

  async function entrar(cpf: string, senha: string) {
    setSessao(await abrirSessao(cpf, senha));
  }

  async function sair() {
    await encerrarSessao();
    setSessao(null);
  }

  return <Contexto value={{ carregando, sessao, entrar, sair }}>{children}</Contexto>;
}

export function useSessao() {
  const estado = use(Contexto);
  if (!estado) throw new Error('useSessao precisa do ProvedorDeSessao');
  return estado;
}
