import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /cadastro", () => {
  describe("Visitante anônimo", () => {
    test("renderiza a página com o formulário de cadastro", async () => {
      const response = await fetch("http://localhost:3000/cadastro");

      expect(response.status).toBe(200);

      const html = await response.text();
      expect(html).toContain("Criar conta");
      expect(html).toContain("Nome de usuário");
      expect(html).toContain("E-mail");
      expect(html).toContain("Senha");
      expect(html).toContain('href="/login"');
    });

    test("com cookie de sessão inválido, ainda renderiza a página", async () => {
      const response = await fetch("http://localhost:3000/cadastro", {
        headers: { Cookie: "session_id=token-invalido" },
      });

      expect(response.status).toBe(200);
    });

    test("vê o botão de entrar com Google", async () => {
      const response = await fetch("http://localhost:3000/cadastro");

      const html = await response.text();
      expect(html).toContain("Entrar com Google");
    });
  });

  describe("Usuário autenticado", () => {
    test("é redirecionado para o board", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/cadastro", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
        redirect: "manual",
      });

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("/");
    });
  });
});
