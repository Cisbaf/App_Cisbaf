import { useEffect, useState, type FormEvent } from 'react';

import { pedir } from '../api.ts';
import { chaveDoIcone, ICONES, localDe, LOCAIS, paraFormulario, paraPedido, TELAS, VAZIO, type Botao, type Formulario, type Local } from '../botoes.ts';

export function Botoes({ aoFalhar }: { aoFalhar: (falha: unknown) => string }) {
  const [botoes, setBotoes] = useState<Botao[]>([]);
  const [versao, setVersao] = useState(0);
  // null: formulário fechado; 0: botão novo; outro número: editando aquele
  const [aberto, setAberto] = useState<number | null>(null);
  const [form, setForm] = useState(VAZIO);
  const [erro, setErro] = useState('');

  useEffect(() => {
    pedir<Botao[]>('/api/admin/atalhos')
      .then(setBotoes)
      .catch((falha) => setErro(aoFalhar(falha)));
  }, [versao]);

  function abrir(botao: Botao | null) {
    setAberto(botao?.id ?? 0);
    setForm(botao ? paraFormulario(botao) : VAZIO);
    setErro('');
    window.scrollTo(0, 0);
  }

  const mudar = (campo: Partial<Formulario>) => setForm({ ...form, ...campo });

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    try {
      await pedir(aberto ? `/api/admin/atalhos/${aberto}` : '/api/admin/atalhos', { metodo: aberto ? 'PUT' : 'POST', corpo: paraPedido(form) });
      setAberto(null);
      setVersao(versao + 1);
    } catch (falha) {
      setErro(aoFalhar(falha));
    }
  }

  async function apagar(botao: Botao) {
    if (!confirm(`Apagar o botão "${botao.titulo}"? Ele some do app.`)) return;
    try {
      await pedir(`/api/admin/atalhos/${botao.id}`, { metodo: 'DELETE' });
      if (aberto === botao.id) setAberto(null);
      setVersao(versao + 1);
    } catch (falha) {
      setErro(aoFalhar(falha));
    }
  }

  const iconeConhecido = ICONES.some((i) => chaveDoIcone(i.ios, i.android) === form.icone);

  return (
    <section>
      <h2>Botões do app</h2>
      {aberto === null ? (
        <button className="principal" onClick={() => abrir(null)}>
          Novo botão
        </button>
      ) : (
        <form className="cartao" onSubmit={salvar}>
          <label>
            Título
            <input value={form.titulo} onChange={(e) => mudar({ titulo: e.target.value })} maxLength={60} required />
          </label>
          <label>
            Onde aparece
            <select value={form.local} onChange={(e) => mudar({ local: e.target.value as Local })}>
              {Object.entries(LOCAIS).map(([valor, nome]) => (
                <option key={valor} value={valor}>
                  {nome}
                </option>
              ))}
            </select>
          </label>
          <label>
            O que abre
            <select value={form.tela} onChange={(e) => mudar({ tela: e.target.value })}>
              <option value="">Um endereço da internet</option>
              {Object.entries(TELAS).map(([valor, nome]) => (
                <option key={valor} value={valor}>
                  Tela do app: {nome}
                </option>
              ))}
            </select>
          </label>
          {!form.tela && (
            <label>
              Endereço
              <input type="url" value={form.endereco} onChange={(e) => mudar({ endereco: e.target.value })} placeholder="https://" maxLength={500} required />
            </label>
          )}
          <label>
            Ícone
            <select value={form.icone} onChange={(e) => mudar({ icone: e.target.value })}>
              {!iconeConhecido && <option value={form.icone}>O atual</option>}
              {ICONES.map((i) => (
                <option key={i.nome} value={chaveDoIcone(i.ios, i.android)}>
                  {i.nome}
                </option>
              ))}
            </select>
          </label>
          <label>
            Ordem (vazio: vai para o fim)
            <input type="number" value={form.ordem} onChange={(e) => mudar({ ordem: e.target.value })} />
          </label>
          <div className="linha">
            <button className="principal">Salvar</button>
            <button type="button" onClick={() => setAberto(null)}>
              Cancelar
            </button>
          </div>
        </form>
      )}
      {erro && <p className="erro">{erro}</p>}
      <table>
        <thead>
          <tr>
            <th>Ordem</th>
            <th>Título</th>
            <th>Onde aparece</th>
            <th>O que abre</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {botoes.map((botao) => (
            <tr key={botao.id}>
              <td>{botao.ordem}</td>
              <td>{botao.titulo}</td>
              <td>{LOCAIS[localDe(botao)]}</td>
              <td className="endereco">{botao.tela ? `Tela: ${TELAS[botao.tela] ?? botao.tela}` : botao.endereco}</td>
              <td className="acoes">
                <button onClick={() => abrir(botao)}>Editar</button>
                <button className="perigo" onClick={() => apagar(botao)}>
                  Apagar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
