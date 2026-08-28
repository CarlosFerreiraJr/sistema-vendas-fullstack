import React from "react";
import { useEffect, useState } from "react";
import { api } from "../api.js";

const vazio = { nome: "", email: "", telefone: "", cidade: "", uf: "" };

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState(vazio);
  const [erro, setErro] = useState("");

  async function carregar() {
    try { setClientes(await api("/clientes")); }
    catch (err) { setErro(err.message); }
  }

  useEffect(() => { carregar(); }, []);

  async function salvar(e) {
    e.preventDefault();
    setErro("");
    try {
      await api("/clientes", { method: "POST", body: JSON.stringify(form) });
      setForm(vazio);
      carregar();
    } catch (err) { setErro(err.message); }
  }

  async function excluirCliente(id) {
      const confirmar = window.confirm(
        "Tem certeza que deseja excluir este cliente?"
      );

      if (!confirmar) return;

      try {
        await api(`/clientes/${id}`, {
          method: "DELETE"
        });

        carregar();
      } catch (err) {
        setErro(err.message);
      }
  }

  return (
    <>
      <header className="page-header">
        <div><h1>Clientes</h1><p>Cadastro e consulta de clientes.</p></div>
      </header>

      <section className="panel">
        <h2>Novo cliente</h2>
        <form className="form-grid" onSubmit={salvar}>
          <input placeholder="Nome *" value={form.nome}
                 onChange={e => setForm({ ...form, nome: e.target.value })} />
          <input placeholder="E-mail" value={form.email}
                 onChange={e => setForm({ ...form, email: e.target.value })} />
         
          <input
            type="text"
            inputMode="numeric"
            placeholder="Telefone"
            maxLength="11"
            value={form.telefone}
            onChange={e => {
              const somenteNumeros = e.target.value.replace(/\D/g, "");
              setForm({
                ...form,
                telefone: somenteNumeros
              });
            }}
          />

          <input placeholder="Cidade" value={form.cidade}
                 onChange={e => setForm({ ...form, cidade: e.target.value })} />
          <input placeholder="UF" maxLength="2" value={form.uf}
                 onChange={e => setForm({ ...form, uf: e.target.value })} />
          <button className="primary">Salvar cliente</button>
        </form>
        {erro && <div className="error">{erro}</div>}
      </section>

      <section className="panel">
        <h2>Clientes Cadastrados</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Nome</th><th>E-mail</th><th>Telefone</th><th>Cidade/UF</th><th>Ações</th></tr>
            </thead>            
             <tbody>
                  {clientes.map(c => (
                    <tr key={c.ID}>
                      <td>{c.ID}</td>
                      <td>{c.NOME}</td>
                      <td>{c.EMAIL}</td>
                      <td>{c.TELEFONE}</td>
                      <td>
                        {[c.CIDADE, c.UF].filter(Boolean).join(" / ")}
                      </td>
                      <td>
                        <button
                          className="delete-button"
                          onClick={() => excluirCliente(c.ID)} >
                          Excluir
                        </button>
                      </td>
                    </tr>
                  ))}              
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
