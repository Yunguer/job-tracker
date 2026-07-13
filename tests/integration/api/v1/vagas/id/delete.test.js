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

describe("DELETE /api/v1/vagas/[id]", () => {
  describe("Usuário anônimo", () => {
    test("retorna 401", async () => {
      const response = await fetch(
        "http://localhost:3000/api/v1/vagas/00000000-0000-4000-8000-000000000000",
        { method: "DELETE" },
      );
      expect(response.status).toBe(401);
    });
  });

  describe("Usuário autenticado", () => {
    test("Exclui a própria vaga", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const createdVaga = await orchestrator.createVaga(createdUser.id);
      const cookie = `session_id=${sessionObject.token}`;

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}`,
        { method: "DELETE", headers: { Cookie: cookie } },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody.id).toBe(createdVaga.id);

      // A vaga não existe mais.
      const followUp = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}`,
        { headers: { Cookie: cookie } },
      );
      expect(followUp.status).toBe(404);
    });

    test("Vaga de outro usuário: 404 (e a vaga sobrevive)", async () => {
      const dono = await orchestrator.createUser();
      const sessaoDono = await orchestrator.createSession(dono.id);
      const vagaDoDono = await orchestrator.createVaga(dono.id);

      const intruso = await orchestrator.createUser();
      const sessaoIntruso = await orchestrator.createSession(intruso.id);

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${vagaDoDono.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${sessaoIntruso.token}` },
        },
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaVagaNaoEncontrada);

      // O dono ainda vê a vaga.
      const followUp = await fetch(
        `http://localhost:3000/api/v1/vagas/${vagaDoDono.id}`,
        { headers: { Cookie: `session_id=${sessaoDono.token}` } },
      );
      expect(followUp.status).toBe(200);
    });
  });
});
