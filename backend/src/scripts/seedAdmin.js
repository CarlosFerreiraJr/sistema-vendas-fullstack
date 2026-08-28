import "dotenv/config";
import bcrypt from "bcryptjs";
import { initPool, getConnection, closePool } from "../config/db.js";

async function main() {
  let conn;

  try {
    await initPool();
    conn = await getConnection();

    const senhaHash = await bcrypt.hash("Admin123!", 12);

    const existing = await conn.execute(
      "SELECT id FROM usuarios WHERE usuario = :usuario",
      { usuario: "admin" }
    );

    if (existing.rows.length) {
      await conn.execute(
        `UPDATE usuarios
            SET senha_hash = :senhaHash,
                nome = 'Administrador',
                perfil = 'ADMIN',
                ativo = 'S'
          WHERE usuario = 'admin'`,
        { senhaHash },
        { autoCommit: true }
      );
      console.log("Usuário admin atualizado.");
    } else {
      await conn.execute(
        `INSERT INTO usuarios (usuario, senha_hash, nome, perfil)
         VALUES ('admin', :senhaHash, 'Administrador', 'ADMIN')`,
        { senhaHash },
        { autoCommit: true }
      );
      console.log("Usuário admin criado.");
    }

    console.log("Login: admin / Admin123!");
  } finally {
    if (conn) await conn.close();
    await closePool();
  }
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
