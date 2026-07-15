import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /vagas/[id]", () => {
  describe("Visitante anônimo", () => {
    test("é redirecionado para o login", async () => {
      const response = await fetch("http://localhost:3000/vagas/qualquer-id", {
        redirect: "manual",
      });

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("/login");
    });
  });

  describe("Usuário autenticado", () => {
    test("vaga inexistente ou id malformado respondem 404", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch(
        "http://localhost:3000/vagas/id-malformado",
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      expect(response.status).toBe(404);
    });

    test("vaga de outro usuário responde 404", async () => {
      const outroUser = await orchestrator.createUser();
      const vagaAlheia = await orchestrator.createVaga(outroUser.id, {
        empresa: "EmpresaAlheia",
        cargo: "Cargo Alheio",
      });

      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch(
        `http://localhost:3000/vagas/${vagaAlheia.id}`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      expect(response.status).toBe(404);
    });

    test("vê o formulário preenchido com os dados da vaga", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const vagaCriada = await orchestrator.createVaga(createdUser.id, {
        empresa: "Acme",
        cargo: "Dev Backend",
        salario: "R$ 8k",
        etapa: "aplicado",
      });

      const response = await fetch(
        `http://localhost:3000/vagas/${vagaCriada.id}`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      expect(response.status).toBe(200);

      const html = await response.text();
      expect(html).toContain('value="Acme"');
      expect(html).toContain('value="Dev Backend"');
      expect(html).toContain('value="R$ 8k"');
      expect(html).toContain("Empresa");
      expect(html).toContain("Cargo");
      expect(html).toContain("Etapa");
      expect(html).toContain("Descrição");
      expect(html).toContain("Salvar");
    });
  });
});
