import { useEffect, useState } from 'react';

import { carregarAtalhos, PADRAO, type Listas } from '@/dados/atalhosDaApi';
import { useSessao } from '@/ganchos/useSessao';

export function useAtalhos(): Listas {
  const { sessao } = useSessao();
  const token = sessao?.token;
  const [listas, setListas] = useState(PADRAO);

  useEffect(() => {
    let vale = true;
    carregarAtalhos(token).then((novas) => vale && setListas(novas));
    return () => {
      vale = false;
    };
  }, [token]);

  // Ao sair, os do colaborador somem na hora, sem esperar a API
  return token ? listas : { ...listas, colaborador: [] };
}
