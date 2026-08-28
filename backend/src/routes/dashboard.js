import { Router } from "express";
import { getConnection } from "../config/db.js";

const router = Router();

router.get("/", async (req, res, next) => {
  let conn;
  try {
    conn = await getConnection();

    const resumo = await conn.execute(`
      SELECT
        (SELECT COUNT(*) FROM clientes) AS clientes,
        (SELECT COUNT(*) FROM produtos WHERE ativo = 'S') AS produtos,
        (SELECT COUNT(*) FROM pedidos) AS pedidos,
        (SELECT NVL(SUM(valor_total), 0) FROM pedidos WHERE status <> 'CANCELADO') AS faturamento
      FROM dual
    `);

    const topProdutos = await conn.execute(`
      SELECT *
        FROM (
          SELECT pr.nome,
                 SUM(i.quantidade) AS quantidade,
                 SUM(i.subtotal) AS valor
            FROM pedido_itens i
            JOIN produtos pr ON pr.id = i.produto_id
            JOIN pedidos p ON p.id = i.pedido_id
           WHERE p.status <> 'CANCELADO'
           GROUP BY pr.nome
           ORDER BY valor DESC
        )
       WHERE ROWNUM <= 5
    `);

    res.json({
      resumo: resumo.rows[0],
      topProdutos: topProdutos.rows
    });
  } catch (err) {
    next(err);
  } finally {
    if (conn) await conn.close();
  }
});

export default router;
