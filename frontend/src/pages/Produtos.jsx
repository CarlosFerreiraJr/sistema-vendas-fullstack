import React from "react";
import { useEffect, useState } from "react";
import { api } from "../api.js";

const vazio = { nome: "", descricao: "", preco: "", estoque: "" };
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export default function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [form, setForm] = useState(vazio);
  const [erro, setErro] = useState("");

  async function carregar() {
    try { setProdutos(await api("/produtos")); }
    catch (err) { setErro(err.message); }
  }

  useEffect(() => { carregar(); }, []);

  async function salvar(e) {
    e.preventDefault();
    try {
      await api("/produtos", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          preco: Number(form.preco),
          estoque: Number(form.estoque || 0)
        })
      });
      setForm(vazio);
      carregar();
    } catch (err) { setErro(err.message); }
  }

  return (
    <>
      <header className="page-header">
        <div><h1>Produtos</h1><p>Catálogo e estoque.</p></div>
      </header>

      <section className="panel">
        <h2>Novo produto</h2>
        <form className="form-grid" onSubmit={salvar}>
          <input placeholder="Nome *" value={form.nome}
                 onChange={e => setForm({ ...form, nome: e.target.value })} />
          <input placeholder="Descrição" value={form.descricao}
                 onChange={e => setForm({ ...form, descricao: e.target.value })} />
          <input placeholder="Preço *" type="number" step="0.01" min="0" value={form.preco}
                 onChange={e => setForm({ ...form, preco: e.target.value })} />
          <input placeholder="Estoque" type="number" step="1" min="0" value={form.estoque}
                 onChange={e => setForm({ ...form, estoque: e.target.value })} />
          <button className="primary">Salvar produto</button>
        </form>
        {erro && <div className="error">{erro}</div>}
      </section>

      <section className="panel">
        <h2>Produtos cadastrados</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Produto</th><th>Preço</th><th>Estoque</th><th>Status</th></tr>
            </thead>
            <tbody>
              {produtos.map(p => (
                <tr key={p.ID}>
                  <td>{p.ID}</td><td>{p.NOME}</td><td>{moeda.format(p.PRECO)}</td>
                  <td>{p.ESTOQUE}</td><td>{p.ATIVO === "S" ? "Ativo" : "Inativo"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
