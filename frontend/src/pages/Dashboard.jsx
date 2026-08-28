import React from "react";
import { useEffect, useState } from "react";
import { Users, Package, ShoppingCart, Banknote } from "lucide-react";
import { api } from "../api.js";

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api("/dashboard").then(setData).catch(err => setErro(err.message));
  }, []);

  if (erro) return <div className="error">{erro}</div>;
  if (!data) return <p>Carregando...</p>;

  const r = data.resumo;

  const cards = [
    ["Clientes", r.CLIENTES, Users],
    ["Produtos ativos", r.PRODUTOS, Package],
    ["Pedidos", r.PEDIDOS, ShoppingCart],
    ["Faturamento", moeda.format(r.FATURAMENTO || 0), Banknote]
  ];

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Visão geral das vendas.</p>
        </div>
      </header>

      <section className="cards">
        {cards.map(([label, value, Icon]) => (
          <article className="stat-card" key={label}>
            <Icon size={22} />
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </section>

      <section className="panel">
        <h2>Top 5 produtos</h2>
        {data.topProdutos.length === 0 ? (
          <p className="muted">Ainda não existem vendas.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Produto</th><th>Quantidade</th><th>Valor</th></tr>
            </thead>
            <tbody>
              {data.topProdutos.map((p, i) => (
                <tr key={i}>
                  <td>{p.NOME}</td>
                  <td>{p.QUANTIDADE}</td>
                  <td>{moeda.format(p.VALOR)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
