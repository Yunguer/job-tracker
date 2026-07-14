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

async function criaUsuarioComVaga(vagaObject) {
  const createdUser = await orchestrator.createUser();
  const sessionObject = await orchestrator.createSession(createdUser.id);
  const createdVaga = await orchestrator.createVaga(createdUser.id, vagaObject);
  return {
    createdUser,
    createdVaga,
    cookie: `session_id=${sessionObject.token}`,
  };
}

describe("GET /api/v1/vagas/[id]/eventos", () => {
  describe("Usuário anônimo", () => {
    test("retorna 401", async () => {
      const response = await fetch(
        "http://localhost:3000/api/v1/vagas/00000000-0000-4000-8000-000000000000/eventos",
      );
      expect(response.status).toBe(401);
    });
  });

  describe("Usuário autenticado", () => {
    test("Vaga sem eventos: lista vazia", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga();

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        { headers: { Cookie: cookie } },
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual([]);
    });

    test("Lista ordenada por data_evento e criação, mais recente primeiro", async () => {
      const { createdUser, createdVaga, cookie } =
        await criaUsuarioComVaga();

      const antigo = await orchestrator.createEvento(
        createdVaga.id,
        createdUser.id,
        { titulo: "Aplicação enviada", data_evento: "2026-07-01" },
      );
      const recente = await orchestrator.createEvento(
        createdVaga.id,
        createdUser.id,
        { titulo: "Entrevista marcada", data_evento: "2026-07-05" },
      );
      const meio = await orchestrator.createEvento(
        createdVaga.id,
        createdUser.id,
        {
          titulo: "Retorno do recrutador",
          nota: "Pediu portfólio",
          data_evento: "2026-07-03",
        },
      );

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        { headers: { Cookie: cookie } },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody).toEqual([
        {
          id: recente.id,
          vaga_id: createdVaga.id,
          titulo: "Entrevista marcada",
          nota: null,
          data_evento: "2026-07-05",
          automatico: false,
          created_at: recente.created_at.toISOString(),
        },
        {
          id: meio.id,
          vaga_id: createdVaga.id,
          titulo: "Retorno do recrutador",
          nota: "Pediu portfólio",
          data_evento: "2026-07-03",
          automatico: false,
          created_at: meio.created_at.toISOString(),
        },
        {
          id: antigo.id,
          vaga_id: createdVaga.id,
          titulo: "Aplicação enviada",
          nota: null,
          data_evento: "2026-07-01",
          automatico: false,
          created_at: antigo.created_at.toISOString(),
        },
      ]);
    });

    test("Não vaza eventos de outra vaga do mesmo usuário", async () => {
      const { createdUser, createdVaga, cookie } =
        await criaUsuarioComVaga();
      const outraVaga = await orchestrator.createVaga(createdUser.id);
      await orchestrator.createEvento(outraVaga.id, createdUser.id, {
        titulo: "Evento da outra vaga",
      });

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        { headers: { Cookie: cookie } },
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual([]);
    });

    test("Vaga de outro usuário: 404", async () => {
      const dono = await orchestrator.createUser();
      const vagaDoDono = await orchestrator.createVaga(dono.id);
      await orchestrator.createEvento(vagaDoDono.id, dono.id, {
        titulo: "Segredo do dono",
      });

      const intruso = await orchestrator.createUser();
      const sessaoIntruso = await orchestrator.createSession(intruso.id);

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${vagaDoDono.id}/eventos`,
        { headers: { Cookie: `session_id=${sessaoIntruso.token}` } },
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaVagaNaoEncontrada);
    });

    test("Vaga inexistente: 404", async () => {
      const { cookie } = await criaUsuarioComVaga();

      const response = await fetch(
        "http://localhost:3000/api/v1/vagas/00000000-0000-4000-8000-000000000000/eventos",
        { headers: { Cookie: cookie } },
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaVagaNaoEncontrada);
    });
  });
});
