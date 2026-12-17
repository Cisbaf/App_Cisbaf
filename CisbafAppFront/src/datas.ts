/** "2026-12-16T09:37:08" vira "16 de dezembro de 2026". */
export const porExtenso = (data: string) => new Date(data).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

export const diaMesAno = (data: string) => `${data.slice(6, 8)}/${data.slice(4, 6)}/${data.slice(0, 4)}`;
