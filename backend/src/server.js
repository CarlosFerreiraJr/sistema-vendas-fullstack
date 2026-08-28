import "dotenv/config";
import app from "./app.js";
import { initPool, closePool } from "./config/db.js";

const port = Number(process.env.PORT || 3000);

async function start() {
  await initPool();

  const server = app.listen(port, () => {
    console.log(`API disponível em http://localhost:${port}`);
  });

  async function shutdown() {
    console.log("\nEncerrando aplicação...");
    server.close(async () => {
      await closePool();
      process.exit(0);
    });
  }

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start().catch(err => {
  console.error("Falha ao iniciar API:", err);
  process.exit(1);
});
