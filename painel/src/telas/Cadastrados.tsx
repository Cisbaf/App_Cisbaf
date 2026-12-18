import { useEffect, useState } from 'react';

import { pedir } from '../api.ts';

type Colaborador = { id: number; nome: string; setor: string | null; matricula: string; cpf: string; banido: boolean; admin: boolean };
type Pagina = { itens: Colaborador[]; pagina: number; totalPaginas: number; total: number };

export function Cadastrados({ aoFalhar }: { aoFalhar: (falha: unknown) => string }) {
  const [pagina, setPagina] = useState(0);
  const [dados, setDados] = useState<Pagina | null>(null);
  const [versao, setVersao] = useState(0);
  const [erro, setErro] = useState('');

  useEffect(() => {
    pedir<Pagina>(`/api/admin/colaboradores?pagina=${pagina}&tamanho=20`)
      .then(setDados)
      .catch((falha) => setErro(aoFalhar(falha)));
  }, [pagina, versao]);

  async function banir(colaborador: Colaborador) {
    if (!confirm(`Banir ${colaborador.nome}? Os dados são apagados e o CPF não se cadastra de novo. Não dá para desfazer.`)) return;
    try {
      await pedir(`/api/admin/colaboradores/${colaborador.id}/banir`, { metodo: 'POST' });
      setVersao(versao + 1);
    } catch (falha) {
      setErro(aoFalhar(falha));
    }
  }

  return (
    <section>
      <h2>Cadastrados {dados && <small>({dados.total})</small>}</h2>
      {erro && <p className="erro">{erro}</p>}
      {!dados ? (
        <p>Carregando…</p>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Setor</th>
                <th>Matrícula</th>
                <th>CPF</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {dados.itens.map((c) => (
                <tr key={c.id}>
                  <td>{c.banido ? <em>Banido</em> : c.nome}</td>
                  <td>{c.setor}</td>
                  <td>{c.matricula}</td>
                  <td>{c.cpf}</td>
                  <td>
                    {c.admin ? 'Administrador' : !c.banido && (
                      <button className="perigo" onClick={() => banir(c)}>
                        Banir
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {dados.totalPaginas > 1 && (
            <p>
              <button disabled={pagina === 0} onClick={() => setPagina(pagina - 1)}>
                Anterior
              </button>{' '}
              {dados.pagina + 1} de {dados.totalPaginas}{' '}
              <button disabled={pagina + 1 >= dados.totalPaginas} onClick={() => setPagina(pagina + 1)}>
                Próxima
              </button>
            </p>
          )}
        </>
      )}
    </section>
  );
}
