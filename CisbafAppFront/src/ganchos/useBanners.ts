import { useEffect, useState } from 'react';

import { buscarBanners, type Banner } from '@/dados/banners';
import { comCopiaLocal } from '@/dados/copiaLocal';

export function useBanners() {
  const [banners, setBanners] = useState<Banner[]>([]);

  useEffect(() => {
    let saiuDaTela = false;
    comCopiaLocal('banners', buscarBanners).then(
      ({ dados }) => {
        if (!saiuDaTela) setBanners(dados);
      },
      (erro: unknown) => console.warn('buscarBanners falhou:', erro),
    );
    return () => {
      saiuDaTela = true;
    };
  }, []);

  return banners;
}
