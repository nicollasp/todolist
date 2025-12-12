import express from "express";
import bcrypt from "bcryptjs";    
import jwt from "jsonwebtoken";   
import dotenv from "dotenv";
import { db } from "../db.js";    

dotenv.config();

const router = express.Router();  

// Rota de registro (criação de usuário)
// POST /auth/register
router.post("/register", async (req, res) => {
  const { nome, email, senha } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({ message: "Nome, email e senha são obrigatórios" });
  }

  try {
    // Verifica se já existe usuário com esse email
    const usuarioExiste = await db.query(
      "SELECT id FROM usuarios WHERE email = $1",
      [email]
    );

    if (usuarioExiste.rows.length > 0) {
      return res.status(400).json({ message: "Email já cadastrado" });
    }

    // Criptografa a senha
    const senhaCriptografada = await bcrypt.hash(senha, 10);

    // Insere novo usuário no banco
    const resultado = await db.query(
      "INSERT INTO usuarios (nome, email, senha) VALUES ($1, $2, $3) RETURNING id, nome, email",
      [nome, email, senhaCriptografada]
    );

    const user = resultado.rows[0];

    // Gera token JWT
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.status(201).json({ user, token });

  } catch (error) {
    console.error("Erro no registro:", error);
    return res.status(500).json({ message: "Erro no servidor" });
  }
});

// Rota de login
// POST /auth/login
router.post("/login", async (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ message: "Email e senha são obrigatórios" });
  }

  try {
    // Busca o usuário pelo email
    const resultado = await db.query(
      "SELECT id, nome, email, senha FROM usuarios WHERE email = $1",
      [email]
    );

    if (resultado.rows.length === 0) {
      return res.status(400).json({ message: "Usuário não encontrado" });
    }

    const user = resultado.rows[0];

    // Compara senha digitada com a senha do banco
    const senhaCorreta = await bcrypt.compare(senha, user.senha);

    if (!senhaCorreta) {
      return res.status(400).json({ message: "Senha incorreta" });
    }

    // Gera token JWT
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.json({
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
      },
      token,
    });

  } catch (error) {
    console.error("Erro no login:", error);
    return res.status(500).json({ message: "Erro no servidor" });
  }
});

export default router;
