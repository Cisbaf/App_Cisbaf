/** "2026-12-16T09:37:08" vira "16 de dezembro de 2026". */
export const porExtenso = (data: string) => new Date(data).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
