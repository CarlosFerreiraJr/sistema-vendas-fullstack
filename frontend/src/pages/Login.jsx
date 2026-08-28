import React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import logo from "../img/logo.png";

export default function Login() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState("admin");
  const [senha, setSenha] = useState("Admin123!");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  async function entrar(e) {
    e.preventDefault();
    setErro("");
    setLoading(true);

    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ usuario, senha })
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("usuario", JSON.stringify(data.usuario));
      navigate("/");
    } catch (err) {
      setErro(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={entrar}>
        <div className="login-logo"> <img src={logo} alt="Logo do Sistema de Vendas"/></div>        
        <p><center>Entre para acessar o painel.</center></p>

        <label>Usuário</label>
        <input value={usuario} onChange={e => setUsuario(e.target.value)} />

        <label>Senha</label>
        <input type="password" value={senha} onChange={e => setSenha(e.target.value)} />

        {erro && <div className="error">{erro}</div>}

        <button className="primary" disabled={loading}>
          {loading ? "Entrando..." : "Entrar"}
        </button>

        <small className="hint">Demo: admin / Admin123!</small>
      </form>
    </div>
  );
}
