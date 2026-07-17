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

  describe("Linha do tempo", () => {
    test("sem eventos, vê o estado vazio", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const vagaCriada = await orchestrator.createVaga(createdUser.id);

      const response = await fetch(
        `http://localhost:3000/vagas/${vagaCriada.id}`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      const html = await response.text();
      expect(html).toContain("Linha do tempo");
      expect(html).toContain("A linha do tempo está vazia.");
      expect(html).toContain("Adicionar evento");
    });

    test("vê o evento manual com título e nota", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const vagaCriada = await orchestrator.createVaga(createdUser.id);
      await orchestrator.createEvento(vagaCriada.id, createdUser.id, {
        titulo: "Call com RH",
        nota: "Retorno prometido em uma semana.",
      });

      const response = await fetch(
        `http://localhost:3000/vagas/${vagaCriada.id}`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      const html = await response.text();
      expect(html).toContain("Call com RH");
      expect(html).toContain("Retorno prometido em uma semana.");
    });

    test("vê o evento automático depois de mudar a etapa", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const vagaCriada = await orchestrator.createVaga(createdUser.id);

      const patchResponse = await fetch(
        `http://localhost:3000/api/v1/vagas/${vagaCriada.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${sessionObject.token}`,
          },
          body: JSON.stringify({ etapa: "aplicado" }),
        },
      );
      expect(patchResponse.status).toBe(200);

      const response = await fetch(
        `http://localhost:3000/vagas/${vagaCriada.id}`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      const html = await response.text();
      expect(html).toContain("Movido para Aplicado");
    });

    test("o evento automático aparece como linha discreta com data", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const vagaCriada = await orchestrator.createVaga(createdUser.id);

      const patchResponse = await fetch(
        `http://localhost:3000/api/v1/vagas/${vagaCriada.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${sessionObject.token}`,
          },
          body: JSON.stringify({ etapa: "aplicado" }),
        },
      );
      expect(patchResponse.status).toBe(200);

      const response = await fetch(
        `http://localhost:3000/vagas/${vagaCriada.id}`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      const html = await response.text();
      expect(html).toContain("· Movido para Aplicado");
    });

    test("mostra as ações de editar e excluir só no evento manual", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const vagaCriada = await orchestrator.createVaga(createdUser.id);
      await orchestrator.createEvento(vagaCriada.id, createdUser.id, {
        titulo: "Call com RH",
      });

      const patchResponse = await fetch(
        `http://localhost:3000/api/v1/vagas/${vagaCriada.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${sessionObject.token}`,
          },
          body: JSON.stringify({ etapa: "aplicado" }),
        },
      );
      expect(patchResponse.status).toBe(200);

      const response = await fetch(
        `http://localhost:3000/vagas/${vagaCriada.id}`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      const html = await response.text();
      expect(html).toContain('aria-label="Editar evento: Call com RH"');
      expect(html).toContain('aria-label="Excluir evento: Call com RH"');
      expect(html).not.toContain("Editar evento: Movido para Aplicado");
    });
  });

  describe("Ações da vaga", () => {
    test("vê o botão de excluir vaga", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const vagaCriada = await orchestrator.createVaga(createdUser.id);

      const response = await fetch(
        `http://localhost:3000/vagas/${vagaCriada.id}`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      const html = await response.text();
      expect(html).toContain("Excluir vaga");
    });
  });

  describe("Trilho de etapas", () => {
    test("mostra a etapa atual da vaga", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const vagaCriada = await orchestrator.createVaga(createdUser.id, {
        empresa: "TrilhoCorp",
        cargo: "Dev",
        etapa: "em_processo",
      });

      const response = await fetch(
        `http://localhost:3000/vagas/${vagaCriada.id}`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      const html = await response.text();
      expect(html).toContain('aria-label="Etapa atual: Em processo"');
      expect(html).toContain("← Board");
    });
  });
});
