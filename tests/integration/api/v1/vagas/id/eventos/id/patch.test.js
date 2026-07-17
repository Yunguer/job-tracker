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

const respostaEventoNaoEncontrado = {
  name: "NotFoundError",
  message: "O evento não foi encontrado no sistema.",
  action: "Verifique o identificador e tente novamente.",
  status_code: 404,
};

const respostaEventoAutomatico = {
  name: "ValidationError",
  message: "O evento automático não pode ser alterado.",
  action: "Edite ou exclua apenas eventos criados por você.",
  status_code: 400,
};

async function criaUsuarioComVagaEEvento(eventoObject) {
  const createdUser = await orchestrator.createUser();
  const sessionObject = await orchestrator.createSession(createdUser.id);
  const createdVaga = await orchestrator.createVaga(createdUser.id);
  const createdEvento = await orchestrator.createEvento(
    createdVaga.id,
    createdUser.id,
    eventoObject,
  );
  return {
    createdUser,
    createdVaga,
    createdEvento,
    cookie: `session_id=${sessionObject.token}`,
  };
}

// Muda a etapa via API para o servidor gerar o evento automático real.
async function criaEventoAutomatico(vagaId, cookie) {
  const patchResponse = await fetch(
    `http://localhost:3000/api/v1/vagas/${vagaId}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ etapa: "aplicado" }),
    },
  );
  expect(patchResponse.status).toBe(200);

  const eventosResponse = await fetch(
    `http://localhost:3000/api/v1/vagas/${vagaId}/eventos`,
    { headers: { Cookie: cookie } },
  );
  const eventos = await eventosResponse.json();
  return eventos.find((umEvento) => umEvento.automatico);
}

function patchEvento(vagaId, eventoId, cookie, body) {
  return fetch(
    `http://localhost:3000/api/v1/vagas/${vagaId}/eventos/${eventoId}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify(body),
    },
  );
}

describe("PATCH /api/v1/vagas/[id]/eventos/[eventoId]", () => {
  describe("Usuário anônimo", () => {
    test("retorna 401", async () => {
      const response = await fetch(
        "http://localhost:3000/api/v1/vagas/00000000-0000-4000-8000-000000000000/eventos/00000000-0000-4000-8000-000000000000",
        { method: "PATCH" },
      );
      expect(response.status).toBe(401);
    });
  });

  describe("Usuário autenticado", () => {
    test("atualiza o título", async () => {
      const { createdVaga, createdEvento, cookie } =
        await criaUsuarioComVagaEEvento({
          titulo: "Call com RH",
          nota: "Nota original",
        });

      const response = await patchEvento(
        createdVaga.id,
        createdEvento.id,
        cookie,
        { titulo: "  Call com a liderança  " },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        id: createdEvento.id,
        vaga_id: createdVaga.id,
        titulo: "Call com a liderança",
        nota: "Nota original",
        data_evento: createdEvento.data_evento,
        automatico: false,
        created_at: responseBody.created_at,
      });
    });

    test("limpa a nota com null e muda a data", async () => {
      const { createdVaga, createdEvento, cookie } =
        await criaUsuarioComVagaEEvento({
          titulo: "Teste técnico",
          nota: "Nota que some",
          data_evento: "2026-07-10",
        });

      const response = await patchEvento(
        createdVaga.id,
        createdEvento.id,
        cookie,
        { nota: null, data_evento: "2026-07-12" },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody.titulo).toBe("Teste técnico");
      expect(responseBody.nota).toBeNull();
      expect(responseBody.data_evento).toBe("2026-07-12");
    });

    test("sem nenhum campo: 400", async () => {
      const { createdVaga, createdEvento, cookie } =
        await criaUsuarioComVagaEEvento();

      const response = await patchEvento(
        createdVaga.id,
        createdEvento.id,
        cookie,
        {},
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "Informe ao menos um campo para atualizar.",
        action: "Envie os campos que deseja alterar.",
        status_code: 400,
      });
    });

    test("com título só de espaços: 400", async () => {
      const { createdVaga, createdEvento, cookie } =
        await criaUsuarioComVagaEEvento();

      const response = await patchEvento(
        createdVaga.id,
        createdEvento.id,
        cookie,
        { titulo: "   " },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O título é obrigatório.",
        action: "Informe o título do evento.",
        status_code: 400,
      });
    });

    test("com data_evento null: 400 (evento sempre tem data)", async () => {
      const { createdVaga, createdEvento, cookie } =
        await criaUsuarioComVagaEEvento();

      const response = await patchEvento(
        createdVaga.id,
        createdEvento.id,
        cookie,
        { data_evento: null },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A data do evento é inválida.",
        action: "Use o formato AAAA-MM-DD.",
        status_code: 400,
      });
    });

    test("com data_evento em formato inválido: 400", async () => {
      const { createdVaga, createdEvento, cookie } =
        await criaUsuarioComVagaEEvento();

      const response = await patchEvento(
        createdVaga.id,
        createdEvento.id,
        cookie,
        { data_evento: "12/07/2026" },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A data do evento é inválida.",
        action: "Use o formato AAAA-MM-DD.",
        status_code: 400,
      });
    });

    test("em evento automático: 400", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVagaEEvento();
      const eventoAutomatico = await criaEventoAutomatico(
        createdVaga.id,
        cookie,
      );

      const response = await patchEvento(
        createdVaga.id,
        eventoAutomatico.id,
        cookie,
        { titulo: "Reescrevendo a história" },
      );
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual(respostaEventoAutomatico);
    });

    test("em vaga de outro usuário: 404 da vaga", async () => {
      const dono = await criaUsuarioComVagaEEvento();

      const intruso = await orchestrator.createUser();
      const sessaoIntruso = await orchestrator.createSession(intruso.id);

      const response = await patchEvento(
        dono.createdVaga.id,
        dono.createdEvento.id,
        `session_id=${sessaoIntruso.token}`,
        { titulo: "Invasão" },
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaVagaNaoEncontrada);
    });

    test("em evento de outra vaga do mesmo usuário: 404 do evento", async () => {
      const { createdUser, createdEvento, cookie } =
        await criaUsuarioComVagaEEvento();
      const outraVaga = await orchestrator.createVaga(createdUser.id);

      const response = await patchEvento(
        outraVaga.id,
        createdEvento.id,
        cookie,
        {
          titulo: "Evento fora da vaga",
        },
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaEventoNaoEncontrado);
    });

    test("com eventoId malformado: 404 do evento", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVagaEEvento();

      const response = await patchEvento(createdVaga.id, "nao-e-uuid", cookie, {
        titulo: "Malformado",
      });
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaEventoNaoEncontrado);
    });

    test("com evento inexistente: 404 do evento", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVagaEEvento();

      const response = await patchEvento(
        createdVaga.id,
        "00000000-0000-4000-8000-000000000000",
        cookie,
        { titulo: "Fantasma" },
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaEventoNaoEncontrado);
    });
  });
});
