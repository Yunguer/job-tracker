// Roda as migrações pendentes no banco LOCAL (fora dos testes), pela linha de comando.
// Carrega o .env.development com dotenv-expand para resolver a interpolação da DATABASE_URL
// ($POSTGRES_*), que o node-pg-migrate sozinho (dotenv puro) não expandiria.
const path = require("node:path");
const dotenv = require("dotenv");
const { expand } = require("dotenv-expand");
const migrationRunner = require("node-pg-migrate").default;

expand(dotenv.config({ path: ".env.development" }));

migrationRunner({
  databaseUrl: process.env.DATABASE_URL,
  dir: path.resolve("infra", "migrations"),
  direction: "up",
  migrationsTable: "pgmigrations",
  verbose: true,
})
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
