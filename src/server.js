import express from "express";
import dotenv from "dotenv";

dotenv.config();

import "./db.js";

const app = express();

// Teste se esta tudo funcionando
app.get("/", (req, res) => {
  res.send("Servidor funcionando!");
});

app.listen(process.env.PORT, () => {
  console.log(`Servidor rodando na porta ${process.env.PORT}`);
});
