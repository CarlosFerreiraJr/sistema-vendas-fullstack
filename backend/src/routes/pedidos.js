import { Router } from "express";
import oracledb from "oracledb";
import { getConnection } from "../config/db.js";

const router = Router();

router.get("/", async (req, res, next) => {
  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT p.id,
              p.data_pedido,
              p.status,
              p.valor_total,
              c.id AS cliente_id,
              c.nome AS cliente
         FROM pedidos p
         JOIN clientes c ON c.id = p.cliente_id
        ORDER BY p.id DESC`
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  } finally {
    if (conn) await conn.close();
  }
});

router.get("/:id", async (req, res, next) => {
  let conn;
  try {
    conn = await getConnection();
    const pedido = await conn.execute(
      `SELECT p.id, p.cliente_id, c.nome AS cliente, p.data_pedido,
              p.status, p.valor_total, p.observacao
         FROM pedidos p
         JOIN clientes c ON c.id = p.cliente_id
        WHERE p.id = :id`,
      { id: Number(req.params.id) }
    );

    if (!pedido.rows[0]) return res.status(404).json({ erro: "Pedido não encontrado." });

    const itens = await conn.execute(
      `SELECT i.id, i.produto_id, pr.nome AS produto,
              i.quantidade, i.preco_unitario, i.subtotal
         FROM pedido_itens i
         JOIN produtos pr ON pr.id = i.produto_id
        WHERE i.pedido_id = :id
        ORDER BY i.id`,
      { id: Number(req.params.id) }
    );

    res.json({ ...pedido.rows[0], ITENS: itens.rows });
  } catch (err) {
    next(err);
  } finally {
    if (conn) await conn.close();
  }
});

router.post("/", async (req, res, next) => {
  let conn;

  try {
    const { clienteId, observacao, itens } = req.body;

    if (!clienteId || !Array.isArray(itens) || itens.length === 0) {
      return res.status(400).json({ erro: "Cliente e itens são obrigatórios." });
    }

    conn = await getConnection();

    let total = 0;
    const itensCalculados = [];

    // FOR UPDATE evita duas vendas concorrentes usarem o mesmo estoque.
    for (const item of itens) {
      const produtoId = Number(item.produtoId);
      const quantidade = Number(item.quantidade);

      if (!produtoId || quantidade <= 0) {
        const erro = new Error("Item de pedido inválido.");
        erro.status = 400;
        throw erro;
      }

      const prod = await conn.execute(
        `SELECT id, nome, preco, estoque
           FROM produtos
          WHERE id = :id
            AND ativo = 'S'
          FOR UPDATE`,
        { id: produtoId }
      );

      const produto = prod.rows[0];

      if (!produto) {
        const erro = new Error(`Produto ${produtoId} não encontrado.`);
        erro.status = 400;
        throw erro;
      }

      if (Number(produto.ESTOQUE) < quantidade) {
        const erro = new Error(`Estoque insuficiente para ${produto.NOME}.`);
        erro.status = 409;
        throw erro;
      }

      const preco = Number(produto.PRECO);
      const subtotal = preco * quantidade;
      total += subtotal;

      itensCalculados.push({ produtoId, quantidade, preco, subtotal });
    }

    const pedidoResult = await conn.execute(
      `INSERT INTO pedidos (cliente_id, valor_total, observacao)
       VALUES (:clienteId, :total, :observacao)
       RETURNING id INTO :id`,
      {
        clienteId: Number(clienteId),
        total,
        observacao: observacao || null,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      }
    );

    const pedidoId = pedidoResult.outBinds.id[0];

    for (const item of itensCalculados) {
      await conn.execute(
        `INSERT INTO pedido_itens
           (pedido_id, produto_id, quantidade, preco_unitario, subtotal)
         VALUES
           (:pedidoId, :produtoId, :quantidade, :preco, :subtotal)`,
        { pedidoId, ...item }
      );

      await conn.execute(
        `UPDATE produtos
            SET estoque = estoque - :quantidade
          WHERE id = :produtoId`,
        { quantidade: item.quantidade, produtoId: item.produtoId }
      );
    }

    await conn.commit();

    res.status(201).json({
      id: pedidoId,
      valorTotal: total,
      mensagem: "Pedido criado com sucesso."
    });
  } catch (err) {
    if (conn) {
      try { await conn.rollback(); } catch {}
    }
    next(err);
  } finally {
    if (conn) await conn.close();
  }
});

export default router;
