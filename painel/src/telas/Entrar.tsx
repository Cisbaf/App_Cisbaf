import { useState, type FormEvent } from 'react';

import { entrarComoAdmin } from '../api.ts';

export function Entrar({ aviso, aoEntrar }: { aviso: string; aoEntrar: (token: string) => void }) {
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const campos = new FormData(evento.currentTarget);
    setErro('');
    setEnviando(true);
    try {
      aoEntrar(await entrarComoAdmin(String(campos.get('cpf')), String(campos.get('senha'))));
    } catch (falha) {
      setErro((falha as Error).message);
      setEnviando(false);
    }
  }

  return (
    <form className="entrar" onSubmit={enviar}>
      <h1>Painel CISBAF</h1>
      {aviso && <p>{aviso}</p>}
      <label>
        CPF
        <input name="cpf" autoComplete="username" inputMode="numeric" required />
      </label>
      <label>
        Senha
        <input name="senha" type="password" autoComplete="current-password" required />
      </label>
      {erro && <p className="erro">{erro}</p>}
      <button className="principal" disabled={enviando}>
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
