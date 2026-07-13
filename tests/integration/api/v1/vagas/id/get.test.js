import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const respostaVagaNaoEncontrada = {
  name: "NotFoundError",
  message: "A vaga informada não foi encontrada no sistema.",
  action: "Verifique o identificador e tente novamente.",
  status_code: 404,
};

describe("GET /api/v1/vagas/[id]", () => {
  describe("Usuário anônimo", () => {
    test("retorna 401", async () => {
      const response = await fetch(
        "http://localhost:3000/api/v1/vagas/00000000-0000-4000-8000-000000000000",
      );
      expect(response.status).toBe(401);
    });
  });

  describe("Usuário autenticado", () => {
    test("Vê a própria vaga", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const createdVaga = await orchestrator.createVaga(createdUser.id, {
        empresa: "Minha Empresa",
        cargo: "Dev",
      });

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}`,
        { headers: { Cookie: `session_id=${sessionObject.token}` } },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody.id).toBe(createdVaga.id);
      expect(responseBody.empresa).toBe("Minha Empresa");
      expect(responseBody.user_id).toBe(createdUser.id);
    });

    test("Vaga de outro usuário: 404 (não vaza existência)", async () => {
      const dono = await orchestrator.createUser();
      const vagaDoDono = await orchestrator.createVaga(dono.id);

      const intruso = await orchestrator.createUser();
      const sessaoIntruso = await orchestrator.createSession(intruso.id);

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${vagaDoDono.id}`,
        { headers: { Cookie: `session_id=${sessaoIntruso.token}` } },
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaVagaNaoEncontrada);
    });

    test("Vaga inexistente: 404 com o mesmo corpo", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch(
        "http://localhost:3000/api/v1/vagas/00000000-0000-4000-8000-000000000000",
        { headers: { Cookie: `session_id=${sessionObject.token}` } },
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaVagaNaoEncontrada);
    });

    test("Id malformado: 404 com o mesmo corpo (sem 500)", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch(
        "http://localhost:3000/api/v1/vagas/nao-e-um-uuid",
        { headers: { Cookie: `session_id=${sessionObject.token}` } },
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaVagaNaoEncontrada);
    });
  });
});
