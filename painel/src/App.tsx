import { useState } from 'react';

import { apagarToken, ErroDaApi, guardarToken, lerToken } from './api.ts';
import { Botoes } from './telas/Botoes.tsx';
import { Cadastrados } from './telas/Cadastrados.tsx';
import { Entrar } from './telas/Entrar.tsx';
import { Setores } from './telas/Setores.tsx';

const ABAS = ['Cadastrados', 'Setores', 'Botões'] as const;

export function App() {
  const [token, setToken] = useState(lerToken);
  const [aba, setAba] = useState<(typeof ABAS)[number]>('Cadastrados');
  const [aviso, setAviso] = useState('');

  function sair() {
    apagarToken();
    setToken(null);
  }

  /** Usado pelas telas: sessão vencida volta para o login, o resto vira texto. */
  function aoFalhar(falha: unknown) {
    if (falha instanceof ErroDaApi && (falha.status === 401 || falha.status === 403)) {
      sair();
      setAviso('A sessão terminou. Entre de novo.');
      return '';
    }
    return falha instanceof Error ? falha.message : 'Algo deu errado.';
  }

  if (!token) {
    return (
      <Entrar
        aviso={aviso}
        aoEntrar={(novo) => {
          guardarToken(novo);
          setToken(novo);
          setAviso('');
        }}
      />
    );
  }

  return (
    <>
      <header>
        <strong>Painel CISBAF</strong>
        <nav>
          {ABAS.map((nome) => (
            <button key={nome} className={nome === aba ? 'ativa' : ''} onClick={() => setAba(nome)}>
              {nome}
            </button>
          ))}
        </nav>
        <button onClick={sair}>Sair</button>
      </header>
      <main>
        {aba === 'Cadastrados' && <Cadastrados aoFalhar={aoFalhar} />}
        {aba === 'Setores' && <Setores aoFalhar={aoFalhar} />}
        {aba === 'Botões' && <Botoes aoFalhar={aoFalhar} />}
      </main>
    </>
  );
}
