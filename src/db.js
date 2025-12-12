import dotenv from "dotenv"; // Importa dotenv para conseguir ler as variáveis do arquivo .env
import pkg from "pg";// Importa o Pool da biblioteca 'pg'
const { Pool } = pkg;
dotenv.config(); // Carrega as variáveis de ambiente para process.env

// Cria um "pool" de conexões com o banco de dados
// Pool = melhora desempenho
const pool = new Pool({
  host: process.env.DB_HOST, // Endereço do banco ('localhost')
  port: process.env.DB_PORT, // Porta padrão do Postgres é 5432
  user: process.env.DB_USER, // Usuário do banco
  password: process.env.DB_PASSWORD, // Senha do banco
  database: process.env.DB_DATABASE, // Nome do banco (todolist)
});
// Exporta uma função 'query' que simplesmente repassa os parâmetros para pool.query
export const db = {
  query: (text, params) => pool.query(text, params),
};


// TESTAR SE O BANCO DE DADOS ESTA FUNCIONANDO
pool
  .connect()
  .then(() => console.log("🟢 Conectado ao banco de dados!"))
  .catch((err) => console.error("🔴 Erro ao conectar no banco:", err));


