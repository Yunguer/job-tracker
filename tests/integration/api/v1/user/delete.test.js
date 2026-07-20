import setCookieParser from "set-cookie-parser";
import orchestrator from "tests/orchestrator.js";
import database from "infra/database.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function criaUsuarioLogado() {
  const createdUser = await orchestrator.createUser();
  const sessionObject = await orchestrator.createSession(createdUser.id);
  return { createdUser, cookie: `session_id=${sessionObject.token}` };
}

function excluiConta(cookie, body) {
  return fetch("http://localhost:3000/api/v1/user", {
    method: "DELETE",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify(body),
  });
}

describe("DELETE /api/v1/user", () => {
  describe("Usuário anônimo", () => {
    test("sem cookie: 401", async () => {
      const response = await fetch("http://localhost:3000/api/v1/user", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmacao: "qualquer" }),
      });

      expect(response.status).toBe(401);
    });
  });

  describe("Usuário autenticado", () => {
    test("sem confirmação: 400", async () => {
      const { cookie } = await criaUsuarioLogado();

      const response = await excluiConta(cookie, {});
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A confirmação não confere.",
        action: "Digite exatamente o seu nome de usuário para excluir a conta.",
        status_code: 400,
      });
    });

    test("com confirmação errada: 400", async () => {
      const { cookie } = await criaUsuarioLogado();

      const response = await excluiConta(cookie, { confirmacao: "outro-nome" });
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A confirmação não confere.",
        action: "Digite exatamente o seu nome de usuário para excluir a conta.",
        status_code: 400,
      });
    });

    test("com o nome correto: exclui, limpa o cookie e invalida a sessão", async () => {
      const { createdUser, cookie } = await criaUsuarioLogado();

      const response = await excluiConta(cookie, {
        confirmacao: createdUser.username,
      });
      expect(response.status).toBe(200);

      expect(await response.json()).toEqual({
        id: createdUser.id,
        username: createdUser.username,
        email: createdUser.email,
        created_at: createdUser.created_at.toISOString(),
        updated_at: createdUser.updated_at.toISOString(),
      });

      const cookieLimpo = setCookieParser(response, { map: true }).session_id;
      expect(cookieLimpo.value).toBe("invalid");
      expect(cookieLimpo.maxAge).toBe(-1);

      // A sessão morreu junto (cascade): "quem sou eu" volta anônimo.
      const depois = await fetch("http://localhost:3000/api/v1/user", {
        headers: { Cookie: cookie },
      });
      expect(await depois.json()).toEqual({ user: null });
    });

    test("as vagas e os eventos somem junto (cascade)", async () => {
      const { createdUser, cookie } = await criaUsuarioLogado();
      const vagaCriada = await orchestrator.createVaga(createdUser.id, {
        empresa: "CascataCorp",
        cargo: "Dev",
      });
      await orchestrator.createEvento(vagaCriada.id, createdUser.id, {
        titulo: "Evento que some com a conta",
      });

      const response = await excluiConta(cookie, {
        confirmacao: createdUser.username,
      });
      expect(response.status).toBe(200);

      // Prova direta no banco: só a sessão morta não diz nada sobre os
      // dados — o cascade tem que ter levado vagas e eventos junto.
      const vagasRestantes = await database.query({
        text: "SELECT count(*)::int AS total FROM vagas WHERE user_id = $1;",
        values: [createdUser.id],
      });
      expect(vagasRestantes.rows[0].total).toBe(0);

      const eventosRestantes = await database.query({
        text: "SELECT count(*)::int AS total FROM eventos WHERE vaga_id = $1;",
        values: [vagaCriada.id],
      });
      expect(eventosRestantes.rows[0].total).toBe(0);
    });
  });
});
