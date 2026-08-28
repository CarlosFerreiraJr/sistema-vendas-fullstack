import express from "express";
import cors from "cors";
import "dotenv/config";

import authRoutes from "./routes/auth.js";
import clientesRoutes from "./routes/clientes.js";
import produtosRoutes from "./routes/produtos.js";
import pedidosRoutes from "./routes/pedidos.js";
import dashboardRoutes from "./routes/dashboard.js";
import { auth } from "./middleware/auth.js";
import { errorHandler } from "./middleware/error.js";

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", api: "vendas-api" });
});

app.use("/api/auth", authRoutes);

app.use("/api/clientes", auth, clientesRoutes);
app.use("/api/produtos", auth, produtosRoutes);
app.use("/api/pedidos", auth, pedidosRoutes);
app.use("/api/dashboard", auth, dashboardRoutes);

app.use(errorHandler);

export default app;
