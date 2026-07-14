import retry from "async-retry";
import database from "infra/database.js";
import migrator from "models/migrator.js";
import { faker } from "@faker-js/faker";
import user from "models/user.js";
import session from "models/session.js";
import vaga from "models/vaga.js";
import evento from "models/evento.js";

// Orquestrador dos testes de integração: espera o servidor subir e prepara o banco.

async function waitForAllServices() {
  await waitForWebServer();

  async function waitForWebServer() {
    return retry(fetchStatusPage, {
      retries: 100,
      maxTimeout: 1000,
    });

    async function fetchStatusPage() {
      const response = await fetch("http://localhost:3000/api/v1/status");
      if (response.status !== 200) {
        throw new Error(`HTTP Error ${response.status}`);
      }
    }
  }
}

async function clearDatabase() {
  await database.query("drop schema public cascade; create schema public;");
}

async function runPendingMigrations() {
  await migrator.runPendingMigrations();
}

async function createUser(userObject) {
  return await user.create({
    username:
      userObject?.username ||
      faker.internet.userName().replace(/[_.-]/g, "").slice(0, 30),
    email: userObject?.email || faker.internet.email(),
    password: userObject?.password || "senha-valida",
  });
}

async function createSession(userId) {
  return await session.create(userId);
}

async function createAdminUser(userObject) {
  const createdUser = await createUser(userObject);
  await database.query({
    text: "UPDATE users SET admin = true WHERE id = $1;",
    values: [createdUser.id],
  });
  return createdUser;
}

async function createVaga(userId, vagaObject) {
  return await vaga.create(userId, {
    empresa: faker.company.name().slice(0, 100),
    cargo: "Desenvolvedor",
    ...vagaObject,
  });
}

async function createEvento(vagaId, userId, eventoObject) {
  return await evento.create(vagaId, userId, {
    titulo: "Evento de teste",
    ...eventoObject,
  });
}

const orchestrator = {
  waitForAllServices,
  clearDatabase,
  runPendingMigrations,
  createUser,
  createSession,
  createAdminUser,
  createVaga,
  createEvento,
};

export default orchestrator;
