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

function deleteEvento(vagaId, eventoId, cookie) {
  return fetch(
    `http://localhost:3000/api/v1/vagas/${vagaId}/eventos/${eventoId}`,
    {
      method: "DELETE",
      headers: { Cookie: cookie },
    },
  );
}

describe("DELETE /api/v1/vagas/[id]/eventos/[eventoId]", () => {
  describe("Usuário anônimo", () => {
    test("retorna 401", async () => {
      const response = await fetch(
        "http://localhost:3000/api/v1/vagas/00000000-0000-4000-8000-000000000000/eventos/00000000-0000-4000-8000-000000000000",
        { method: "DELETE" },
      );
      expect(response.status).toBe(401);
    });
  });

  describe("Usuário autenticado", () => {
    test("exclui o evento manual e ele some da listagem", async () => {
      const { createdVaga, createdEvento, cookie } =
        await criaUsuarioComVagaEEvento({
          titulo: "Evento que some",
          nota: "Alguma nota",
        });

      const response = await deleteEvento(
        createdVaga.id,
        createdEvento.id,
        cookie,
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        id: createdEvento.id,
        vaga_id: createdVaga.id,
        titulo: "Evento que some",
        nota: "Alguma nota",
        data_evento: createdEvento.data_evento,
        automatico: false,
        created_at: responseBody.created_at,
      });

      const eventosResponse = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        { headers: { Cookie: cookie } },
      );
      const eventos = await eventosResponse.json();
      expect(eventos).toEqual([]);
    });

    test("em evento automático: 400", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVagaEEvento();
      const eventoAutomatico = await criaEventoAutomatico(
        createdVaga.id,
        cookie,
      );

      const response = await deleteEvento(
        createdVaga.id,
        eventoAutomatico.id,
        cookie,
      );
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual(respostaEventoAutomatico);
    });

    test("em vaga de outro usuário: 404 da vaga", async () => {
      const dono = await criaUsuarioComVagaEEvento();

      const intruso = await orchestrator.createUser();
      const sessaoIntruso = await orchestrator.createSession(intruso.id);

      const response = await deleteEvento(
        dono.createdVaga.id,
        dono.createdEvento.id,
        `session_id=${sessaoIntruso.token}`,
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaVagaNaoEncontrada);
    });

    test("em evento de outra vaga do mesmo usuário: 404 do evento", async () => {
      const { createdUser, createdEvento, cookie } =
        await criaUsuarioComVagaEEvento();
      const outraVaga = await orchestrator.createVaga(createdUser.id);

      const response = await deleteEvento(
        outraVaga.id,
        createdEvento.id,
        cookie,
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaEventoNaoEncontrado);
    });

    test("com eventoId malformado: 404 do evento", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVagaEEvento();

      const response = await deleteEvento(createdVaga.id, "nao-e-uuid", cookie);
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaEventoNaoEncontrado);
    });

    test("com evento inexistente: 404 do evento", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVagaEEvento();

      const response = await deleteEvento(
        createdVaga.id,
        "00000000-0000-4000-8000-000000000000",
        cookie,
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaEventoNaoEncontrado);
    });
  });
});
