import express from "express";
import dotenv from "dotenv";
dotenv.config();

import "./db.js";

import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";

const app = express();

// Permite receber JSON no body
app.use(express.json());

// Rotas
app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);

// Rota teste
app.get("/", (req, res) => {
  res.send("Servidor funcionando!");
});

// Inicia servidor
app.listen(process.env.PORT, () => {
  console.log(`Servidor rodando na porta ${process.env.PORT}`);
});
