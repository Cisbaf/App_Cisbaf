import { useEffect, useState } from 'react';

import { comCopiaLocal } from '@/dados/copiaLocal';
import { buscarProcessos, type Processo } from '@/dados/processos';

type Estado =
  | { situacao: 'carregando' }
  | { situacao: 'erro'; mensagem: string }
  | { situacao: 'pronto'; processos: Processo[]; salvo: boolean };

export function useProcessos() {
  const [estado, setEstado] = useState<Estado>({ situacao: 'carregando' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let saiuDaTela = false;
    comCopiaLocal('processos', buscarProcessos).then(
      ({ dados, salvo }) => {
        if (!saiuDaTela) setEstado({ situacao: 'pronto', processos: dados, salvo });
      },
      (erro: unknown) => {
        if (saiuDaTela) return;
        console.warn('buscarProcessos falhou:', erro);
        setEstado({ situacao: 'erro', mensagem: String(erro) });
      },
    );
    return () => {
      saiuDaTela = true;
    };
  }, [tentativa]);

  function tentarDeNovo() {
    setEstado({ situacao: 'carregando' });
    setTentativa((n) => n + 1);
  }

  return { estado, tentarDeNovo };
}
