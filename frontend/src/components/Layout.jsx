import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, Package, ShoppingCart, LogOut } from "lucide-react";

export default function Layout() {
  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");

  function sair() {
    localStorage.clear();
    navigate("/login");
  }

  const links = [
    ["/", "Dashboard", LayoutDashboard],
    ["/clientes", "Clientes", Users],
    ["/produtos", "Produtos", Package],
    ["/pedidos", "Pedidos", ShoppingCart]
  ];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">          
          <div>
            <strong>Vendas</strong>
            <small>React + Oracle</small>
          </div>
        </div>

        <nav>
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === "/"}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user">
            <strong>{usuario.nome || "Usuário"}</strong>
            <small>{usuario.perfil || ""}</small>
          </div>
          <button className="icon-button" onClick={sair} title="Sair">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
