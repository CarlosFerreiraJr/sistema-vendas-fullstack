import oracledb from "oracledb";
import { Router } from "express";
import { getConnection } from "../config/db.js";

const router = Router();

router.get("/", async (req, res, next) => {
  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT id, nome, email, telefone, cidade, uf, criado_em
         FROM clientes
        ORDER BY nome`
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  } finally {
    if (conn) await conn.close();
  }
});

router.post("/", async (req, res, next) => {
  let conn;
  try {
    const { nome, email, telefone, cidade, uf } = req.body;
    if (!nome) return res.status(400).json({ erro: "Nome é obrigatório." });

    conn = await getConnection();
    const result = await conn.execute(
      `INSERT INTO clientes (nome, email, telefone, cidade, uf)
       VALUES (:nome, :email, :telefone, :cidade, :uf)
       RETURNING id INTO :id`,
      {
        nome,
        email: email || null,
        telefone: telefone || null,
        cidade: cidade || null,
        uf: uf?.toUpperCase() || null,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      },
      { autoCommit: true }
    );

    res.status(201).json({ id: result.outBinds.id[0], mensagem: "Cliente criado." });
  } catch (err) {
    next(err);
  } finally {
    if (conn) await conn.close();
  }
});

router.put("/:id", async (req, res, next) => {
  let conn;
  try {
    const { nome, email, telefone, cidade, uf } = req.body;
    conn = await getConnection();

    const result = await conn.execute(
      `UPDATE clientes
          SET nome = :nome,
              email = :email,
              telefone = :telefone,
              cidade = :cidade,
              uf = :uf
        WHERE id = :id`,
      {
        id: Number(req.params.id),
        nome,
        email: email || null,
        telefone: telefone || null,
        cidade: cidade || null,
        uf: uf?.toUpperCase() || null
      },
      { autoCommit: true }
    );

    if (!result.rowsAffected) return res.status(404).json({ erro: "Cliente não encontrado." });
    res.json({ mensagem: "Cliente atualizado." });
  } catch (err) {
    next(err);
  } finally {
    if (conn) await conn.close();
  }
});

router.delete("/:id", async (req, res, next) => {
  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      "DELETE FROM clientes WHERE id = :id",
      { id: Number(req.params.id) },
      { autoCommit: true }
    );

    if (!result.rowsAffected) return res.status(404).json({ erro: "Cliente não encontrado." });
    res.json({ mensagem: "Cliente removido." });
  } catch (err) {
    if (err.errorNum === 2292) {
      return res.status(409).json({ erro: "Cliente possui pedidos e não pode ser excluído." });
    }
    next(err);
  } finally {
    if (conn) await conn.close();
  }
});

export default router;
