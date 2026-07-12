import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/migrations", () => {
  describe("Usuário anônimo", () => {
    test("retorna 401", async () => {
      const response = await fetch("http://localhost:3000/api/v1/migrations", {
        method: "POST",
      });
      expect(response.status).toBe(401);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        name: "UnauthorizedError",
        message: "Usuário não possui sessão ativa.",
        action: "Verifique se este usuário está logado e tente novamente.",
        status_code: 401,
      });
    });
  });

  describe("Usuário autenticado sem privilégio", () => {
    test("retorna 403", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/api/v1/migrations", {
        method: "POST",
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(403);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Usuário não tem permissão para executar esta ação.",
        action: "Contate o administrador do sistema.",
        status_code: 403,
      });
    });
  });

  describe("Usuário administrador", () => {
    test("executa migrações (vazio quando não há pendentes)", async () => {
      const adminUser = await orchestrator.createAdminUser();
      const sessionObject = await orchestrator.createSession(adminUser.id);

      const response = await fetch("http://localhost:3000/api/v1/migrations", {
        method: "POST",
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      // Todas as migrações já rodaram no beforeAll (a tabela users precisa
      // existir para criar o admin), então não sobra pendente: 200 com [].
      // O caminho 201 (rodar pendentes de verdade) segue coberto pelo
      // orchestrator.runPendingMigrations, que usa o mesmo migrator.
      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(Array.isArray(responseBody)).toBe(true);
      expect(responseBody.length).toBe(0);
    });
  });
});
