import oracledb from "oracledb";
import { Router } from "express";
import { getConnection } from "../config/db.js";

const router = Router();

router.get("/", async (req, res, next) => {
  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT id, nome, descricao, preco, estoque, ativo, criado_em
         FROM produtos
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
    const { nome, descricao, preco, estoque = 0 } = req.body;
    if (!nome || preco === undefined) {
      return res.status(400).json({ erro: "Nome e preço são obrigatórios." });
    }

    conn = await getConnection();
    const result = await conn.execute(
      `INSERT INTO produtos (nome, descricao, preco, estoque)
       VALUES (:nome, :descricao, :preco, :estoque)
       RETURNING id INTO :id`,
      {
        nome,
        descricao: descricao || null,
        preco: Number(preco),
        estoque: Number(estoque),
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      },
      { autoCommit: true }
    );

    res.status(201).json({ id: result.outBinds.id[0], mensagem: "Produto criado." });
  } catch (err) {
    next(err);
  } finally {
    if (conn) await conn.close();
  }
});

router.put("/:id", async (req, res, next) => {
  let conn;
  try {
    const { nome, descricao, preco, estoque, ativo = "S" } = req.body;
    conn = await getConnection();

    const result = await conn.execute(
      `UPDATE produtos
          SET nome = :nome,
              descricao = :descricao,
              preco = :preco,
              estoque = :estoque,
              ativo = :ativo
        WHERE id = :id`,
      {
        id: Number(req.params.id),
        nome,
        descricao: descricao || null,
        preco: Number(preco),
        estoque: Number(estoque),
        ativo
      },
      { autoCommit: true }
    );

    if (!result.rowsAffected) return res.status(404).json({ erro: "Produto não encontrado." });
    res.json({ mensagem: "Produto atualizado." });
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
      `UPDATE produtos SET ativo = 'N' WHERE id = :id`,
      { id: Number(req.params.id) },
      { autoCommit: true }
    );

    if (!result.rowsAffected) return res.status(404).json({ erro: "Produto não encontrado." });
    res.json({ mensagem: "Produto desativado." });
  } catch (err) {
    next(err);
  } finally {
    if (conn) await conn.close();
  }
});

export default router;
