import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

function dataLocalISO(diasAtras) {
  const data = new Date();
  data.setDate(data.getDate() - diasAtras);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

describe("GET /perfil", () => {
  describe("Visitante anônimo", () => {
    test("é redirecionado para o login", async () => {
      const response = await fetch("http://localhost:3000/perfil", {
        redirect: "manual",
      });

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("/login");
    });
  });

  describe("Usuário autenticado", () => {
    test("vê o nome, o e-mail e o resumo das suas vagas", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      await orchestrator.createVaga(createdUser.id, {
        empresa: "PerfilCorp",
        cargo: "Dev",
        etapa: "em_processo",
        data_aplicacao: dataLocalISO(12),
      });
      await orchestrator.createVaga(createdUser.id, {
        empresa: "OutraCorp",
        cargo: "Dev",
        etapa: "encerrado",
      });

      const response = await fetch("http://localhost:3000/perfil", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(200);

      const html = await response.text();
      expect(html).toContain(createdUser.username);
      expect(html).toContain(createdUser.email);
      expect(html).toContain("Vagas no total");
      expect(html).toContain("Em processo");
      expect(html).toContain("PerfilCorp");
      expect(html).toContain("12 dias");
    });

    test("vaga aplicada hoje aparece como hoje, não como 0 dias", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      await orchestrator.createVaga(createdUser.id, {
        empresa: "HojeCorp",
        cargo: "Dev",
        etapa: "aplicado",
        data_aplicacao: dataLocalISO(0),
      });

      const response = await fetch("http://localhost:3000/perfil", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain("Aplicada hoje.");
      expect(html).not.toContain("há 0 dias");
    });

    test("sem vagas, vê o convite em vez dos números", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/perfil", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain("Seu resumo aparece aqui");
    });

    test("não conta vagas de outros usuários", async () => {
      const outroUser = await orchestrator.createUser();
      await orchestrator.createVaga(outroUser.id, {
        empresa: "AlheiaCorp",
        cargo: "Dev",
      });

      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/perfil", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).not.toContain("AlheiaCorp");
      expect(html).toContain("Seu resumo aparece aqui");
    });

    test("conta os eventos registrados nas suas vagas", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const vagaCriada = await orchestrator.createVaga(createdUser.id, {
        empresa: "EventoCorp",
        cargo: "Dev",
      });
      await orchestrator.createEvento(vagaCriada.id, createdUser.id, {
        titulo: "Primeira conversa",
      });
      await orchestrator.createEvento(vagaCriada.id, createdUser.id, {
        titulo: "Segunda conversa",
      });

      const response = await fetch("http://localhost:3000/perfil", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain("Eventos registrados");
      expect(html).toContain(">2<");
    });
  });
});
