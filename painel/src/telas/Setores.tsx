import { useEffect, useState, type FormEvent } from 'react';

import { pedir } from '../api.ts';

type Setor = { id: number; nome: string };

export function Setores({ aoFalhar }: { aoFalhar: (falha: unknown) => string }) {
  const [setores, setSetores] = useState<Setor[]>([]);
  const [versao, setVersao] = useState(0);
  const [editando, setEditando] = useState<Setor | null>(null);
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => {
    pedir<Setor[]>('/api/setores')
      .then(setSetores)
      .catch((falha) => setErro(aoFalhar(falha)));
  }, [versao]);

  function editar(setor: Setor | null) {
    setEditando(setor);
    setNome(setor?.nome ?? '');
    setErro('');
  }

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    try {
      await pedir(editando ? `/api/admin/setores/${editando.id}` : '/api/admin/setores', { metodo: editando ? 'PUT' : 'POST', corpo: { nome } });
      editar(null);
      setVersao(versao + 1);
    } catch (falha) {
      setErro(aoFalhar(falha));
    }
  }

  return (
    <section>
      <h2>Setores</h2>
      <form className="linha" onSubmit={salvar}>
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome do setor" aria-label="Nome do setor" required />
        <button className="principal">{editando ? 'Salvar' : 'Adicionar'}</button>
        {editando && (
          <button type="button" onClick={() => editar(null)}>
            Cancelar
          </button>
        )}
      </form>
      {erro && <p className="erro">{erro}</p>}
      <table>
        <tbody>
          {setores.map((setor) => (
            <tr key={setor.id}>
              <td>{setor.nome}</td>
              <td>
                <button onClick={() => editar(setor)}>Renomear</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
