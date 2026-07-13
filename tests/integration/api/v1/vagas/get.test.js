import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/vagas", () => {
  describe("Usuário anônimo", () => {
    test("retorna 401", async () => {
      const response = await fetch("http://localhost:3000/api/v1/vagas");
      expect(response.status).toBe(401);

      expect(await response.json()).toEqual({
        name: "UnauthorizedError",
        message: "Usuário não possui sessão ativa.",
        action: "Verifique se este usuário está logado e tente novamente.",
        status_code: 401,
      });
    });
  });

  describe("Usuário autenticado", () => {
    test("Lista só as próprias vagas, mais recentes primeiro", async () => {
      const userA = await orchestrator.createUser();
      const sessionA = await orchestrator.createSession(userA.id);
      const vagaAntiga = await orchestrator.createVaga(userA.id, {
        empresa: "Antiga SA",
      });
      const vagaRecente = await orchestrator.createVaga(userA.id, {
        empresa: "Recente SA",
      });

      const userB = await orchestrator.createUser();
      await orchestrator.createVaga(userB.id, { empresa: "Do Outro LTDA" });

      const response = await fetch("http://localhost:3000/api/v1/vagas", {
        headers: { Cookie: `session_id=${sessionA.token}` },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody).toHaveLength(2);
      expect(responseBody[0].id).toBe(vagaRecente.id);
      expect(responseBody[1].id).toBe(vagaAntiga.id);
      expect(responseBody.every((vaga) => vaga.user_id === userA.id)).toBe(
        true,
      );
    });

    test("Sem vagas: lista vazia", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/api/v1/vagas", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual([]);
    });
  });
});
