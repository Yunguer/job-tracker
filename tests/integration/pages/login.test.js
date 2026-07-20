import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /login", () => {
  describe("Visitante anônimo", () => {
    test("renderiza a página com o formulário de login", async () => {
      const response = await fetch("http://localhost:3000/login");

      expect(response.status).toBe(200);

      const html = await response.text();
      expect(html).toContain("Entrar");
      expect(html).toContain("E-mail");
      expect(html).toContain("Senha");
      expect(html).toContain('href="/cadastro"');
    });

    test("com cookie de sessão inválido, ainda renderiza a página", async () => {
      const response = await fetch("http://localhost:3000/login", {
        headers: { Cookie: "session_id=token-invalido" },
      });

      expect(response.status).toBe(200);
    });

    test("vê o toggle de tema e a marca", async () => {
      const response = await fetch("http://localhost:3000/login");

      const html = await response.text();
      expect(html).toContain('aria-label="Alternar tema"');
      expect(html).toContain("Job Tracker");
    });

    test("vê o botão de entrar com Google", async () => {
      const response = await fetch("http://localhost:3000/login");

      const html = await response.text();
      expect(html).toContain("Entrar com Google");
      expect(html).toContain('href="/api/v1/oauth/google"');
    });

    test("com erro de oauth na URL, vê a mensagem", async () => {
      const response = await fetch("http://localhost:3000/login?erro=oauth");

      const html = await response.text();
      expect(html).toContain(
        "Não foi possível entrar com o Google. Tente de novo.",
      );
    });

    test("vê a prévia do produto no painel", async () => {
      const response = await fetch("http://localhost:3000/login");

      const html = await response.text();
      expect(html).toContain("Estúdio Aurora");
      expect(html).toContain("Aplicada há 3 dias");
    });
  });

  describe("Usuário autenticado", () => {
    test("é redirecionado para o board", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/login", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
        redirect: "manual",
      });

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("/");
    });
  });
});
