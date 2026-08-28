import React from "react";
import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export default function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [clienteId, setClienteId] = useState("");
  const [produtoId, setProdutoId] = useState("");
  const [quantidade, setQuantidade] = useState(1);
  const [itens, setItens] = useState([]);
  const [erro, setErro] = useState("");

  async function carregar() {
    try {
      const [p, c, pr] = await Promise.all([
        api("/pedidos"),
        api("/clientes"),
        api("/produtos")
      ]);
      setPedidos(p);
      setClientes(c);
      setProdutos(pr.filter(x => x.ATIVO === "S"));
    } catch (err) { setErro(err.message); }
  }

  useEffect(() => { carregar(); }, []);

  function adicionar() {
    const produto = produtos.find(p => String(p.ID) === String(produtoId));
    const qtd = Number(quantidade);

    if (!produto || qtd <= 0) return;

    setItens(prev => [
      ...prev,
      { produtoId: produto.ID, nome: produto.NOME, quantidade: qtd, preco: Number(produto.PRECO) }
    ]);
    setProdutoId("");
    setQuantidade(1);
  }

  const total = useMemo(
    () => itens.reduce((s, i) => s + i.quantidade * i.preco, 0),
    [itens]
  );

  async function salvar() {
    try {
      await api("/pedidos", {
        method: "POST",
        body: JSON.stringify({
          clienteId: Number(clienteId),
          itens: itens.map(i => ({ produtoId: i.produtoId, quantidade: i.quantidade }))
        })
      });
      setClienteId("");
      setItens([]);
      carregar();
    } catch (err) { setErro(err.message); }
  }

  return (
    <>
      <header className="page-header">
        <div><h1>Pedidos</h1><p>Registro de vendas e baixa automática de estoque.</p></div>
      </header>

      <section className="panel">
        <h2>Novo pedido</h2>

        <div className="order-form">
          <select value={clienteId} onChange={e => setClienteId(e.target.value)}>
            <option value="">Selecione o cliente</option>
            {clientes.map(c => <option key={c.ID} value={c.ID}>{c.NOME}</option>)}
          </select>

          <div className="item-line">
            <select value={produtoId} onChange={e => setProdutoId(e.target.value)}>
              <option value="">Selecione o produto</option>
              {produtos.map(p => (
                <option key={p.ID} value={p.ID}>
                  {p.NOME} — {moeda.format(p.PRECO)} — estoque {p.ESTOQUE}
                </option>
              ))}
            </select>
            <input type="number" min="1" value={quantidade}
                   onChange={e => setQuantidade(e.target.value)} />
            <button type="button" className="secondary" onClick={adicionar}>Adicionar</button>
          </div>

          {itens.length > 0 && (
            <table>
              <thead><tr><th>Produto</th><th>Qtd.</th><th>Unitário</th><th>Subtotal</th><th></th></tr></thead>
              <tbody>
                {itens.map((i, idx) => (
                  <tr key={idx}>
                    <td>{i.nome}</td><td>{i.quantidade}</td>
                    <td>{moeda.format(i.preco)}</td>
                    <td>{moeda.format(i.quantidade * i.preco)}</td>
                    <td><button className="link-danger" onClick={() => setItens(itens.filter((_, x) => x !== idx))}>Remover</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="order-total">Total: <strong>{moeda.format(total)}</strong></div>
          <button className="primary" disabled={!clienteId || itens.length === 0} onClick={salvar}>
            Criar pedido
          </button>
        </div>

        {erro && <div className="error">{erro}</div>}
      </section>

      <section className="panel">
        <h2>Últimos pedidos</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Cliente</th><th>Data</th><th>Status</th><th>Total</th></tr></thead>
            <tbody>
              {pedidos.map(p => (
                <tr key={p.ID}>
                  <td>{p.ID}</td><td>{p.CLIENTE}</td>
                  <td>{new Date(p.DATA_PEDIDO).toLocaleString("pt-BR")}</td>
                  <td>{p.STATUS}</td><td>{moeda.format(p.VALOR_TOTAL)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
