import express from "express";
import { db } from "../db.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Criar tarefa (POST /tasks)
router.post("/", authMiddleware, async (req, res) => {
  const { titulo, descricao, data_vencimento } = req.body;
  const userId = req.userId; // vem do middleware

  if (!titulo) {
    return res.status(400).json({ message: "Título é obrigatório" });
  }

  try {
    const resultado = await db.query(
      "INSERT INTO tarefas (titulo, descricao, data_vencimento, concluida, usuarios_id) VALUES ($1, $2, $3, false, $4) RETURNING *",
      [titulo, descricao, data_vencimento, userId]
    );

    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    console.log("Erro ao criar tarefa:", error);
    res.status(500).json({ message: "Erro ao criar tarefa" });
  }
});

// Listar tarefas (GET /tasks)
router.get("/", authMiddleware, async (req, res) => {
  const userId = req.userId;

  try {
    const resultado = await db.query(
      "SELECT * FROM tarefas WHERE usuarios_id = $1 ORDER BY id DESC",
      [userId]
    );

    res.json(resultado.rows);
  } catch (error) {
    console.log("Erro ao listar tarefas:", error);
    res.status(500).json({ message: "Erro ao listar tarefas" });
  }
});

// Editar tarefa (PUT /tasks/:id)
router.put("/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { titulo, descricao, data_vencimento, concluida } = req.body;
  const userId = req.userId;

  try {
    const resultado = await db.query(
      "UPDATE tarefas SET titulo = $1, descricao = $2, data_vencimento = $3, concluida = $4 WHERE id = $5 AND usuarios_id = $6 RETURNING *",
      [titulo, descricao, data_vencimento, concluida, id, userId]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({ message: "Tarefa não encontrada" });
    }

    res.json(resultado.rows[0]);
  } catch (error) {
    console.log("Erro ao editar tarefa:", error);
    res.status(500).json({ message: "Erro ao editar tarefa" });
  }
});

// Atualizar status (PATCH /tasks/:id/status)
router.patch("/:id/status", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { concluida } = req.body;
  const userId = req.userId;

  try {
    const resultado = await db.query(
      "UPDATE tarefas SET concluida = $1 WHERE id = $2 AND usuarios_id = $3 RETURNING *",
      [concluida, id, userId]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({ message: "Tarefa não encontrada" });
    }

    res.json(resultado.rows[0]);
  } catch (error) {
    console.log("Erro ao atualizar status:", error);
    res.status(500).json({ message: "Erro ao atualizar status" });
  }
});

// Deletar tarefa (DELETE /tasks/:id)
router.delete("/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const resultado = await db.query(
      "DELETE FROM tarefas WHERE id = $1 AND usuarios_id = $2 RETURNING *",
      [id, userId]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({ message: "Tarefa não encontrada" });
    }

    res.json({ message: "Tarefa removida" });
  } catch (error) {
    console.log("Erro ao deletar tarefa:", error);
    res.status(500).json({ message: "Erro ao deletar tarefa" });
  }
});

export default router;
