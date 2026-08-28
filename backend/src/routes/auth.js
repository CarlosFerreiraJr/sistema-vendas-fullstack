import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getConnection } from "../config/db.js";

const router = Router();

router.post("/login", async (req, res, next) => {
  let conn;

  try {
    const { usuario, senha } = req.body;

    if (!usuario || !senha) {
      return res.status(400).json({ erro: "Informe usuário e senha." });
    }

    conn = await getConnection();

    const result = await conn.execute(
      `SELECT id, usuario, senha_hash, nome, perfil
         FROM usuarios
        WHERE usuario = :usuario
          AND ativo = 'S'`,
      { usuario }
    );

    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(senha, user.SENHA_HASH))) {
      return res.status(401).json({ erro: "Usuário ou senha inválidos." });
    }

    const token = jwt.sign(
      {
        id: user.ID,
        usuario: user.USUARIO,
        nome: user.NOME,
        perfil: user.PERFIL
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
    );

    res.json({
      token,
      usuario: {
        id: user.ID,
        usuario: user.USUARIO,
        nome: user.NOME,
        perfil: user.PERFIL
      }
    });
  } catch (err) {
    next(err);
  } finally {
    if (conn) await conn.close();
  }
});

export default router;
