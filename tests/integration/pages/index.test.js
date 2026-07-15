import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /", () => {
  describe("Visitante anônimo", () => {
    test("é redirecionado para o login", async () => {
      const response = await fetch("http://localhost:3000/", {
        redirect: "manual",
      });

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("/login");
    });

    test("com cookie de sessão inválido, também é redirecionado", async () => {
      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: "session_id=token-invalido" },
        redirect: "manual",
      });

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("/login");
    });
  });

  describe("Usuário autenticado", () => {
    test("vê o board com as 5 colunas, seu nome e o botão de sair", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(200);

      const html = await response.text();
      expect(html).toContain("Interessado");
      expect(html).toContain("Aplicado");
      expect(html).toContain("Em processo");
      expect(html).toContain("Oferta");
      expect(html).toContain("Encerrado");
      expect(html).toContain(createdUser.username);
      expect(html).toContain("Sair");
    });

    test("sem vagas, vê o estado vazio das colunas", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain("Nenhuma vaga");
    });
  });
});
