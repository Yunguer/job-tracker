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
    createdVaga,
    cookie: `session_id=${sessionObject.token}`,
  };
}

describe("PATCH /api/v1/vagas/[id]", () => {
  describe("Usuário anônimo", () => {
    test("retorna 401", async () => {
      const response = await fetch(
        "http://localhost:3000/api/v1/vagas/00000000-0000-4000-8000-000000000000",
        { method: "PATCH" },
      );
      expect(response.status).toBe(401);
    });
  });

  describe("Usuário autenticado", () => {
    test("Atualização parcial não toca os demais campos", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga({
        empresa: "Antes SA",
        cargo: "Dev",
        salario: "R$ 5k",
      });

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ empresa: "Depois SA", salario: "R$ 7k" }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody.empresa).toBe("Depois SA");
      expect(responseBody.salario).toBe("R$ 7k");
      expect(responseBody.cargo).toBe("Dev");
      expect(responseBody.etapa).toBe(createdVaga.etapa);
      // createdVaga.updated_at vem do model como Date; getTime preserva os ms.
      expect(Date.parse(responseBody.updated_at)).toBeGreaterThan(
        new Date(createdVaga.updated_at).getTime(),
      );
    });

    test("Move de etapa", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga({});

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ etapa: "em_processo" }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody.etapa).toBe("em_processo");
    });

    test("Com etapa inválida", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga({});

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ etapa: "contratado_dos_sonhos" }),
        },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A etapa informada é inválida.",
        action:
          "Utilize uma das etapas: interessado, aplicado, em_processo, oferta, encerrado.",
        status_code: 400,
      });
    });

    test("Sem nenhum campo para atualizar", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga({});

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({}),
        },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "Informe ao menos um campo para atualizar.",
        action: "Envie os campos que deseja alterar.",
        status_code: 400,
      });
    });

    test("Vaga de outro usuário: 404", async () => {
      const dono = await orchestrator.createUser();
      const vagaDoDono = await orchestrator.createVaga(dono.id);

      const intruso = await orchestrator.createUser();
      const sessaoIntruso = await orchestrator.createSession(intruso.id);

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${vagaDoDono.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${sessaoIntruso.token}`,
          },
          body: JSON.stringify({ empresa: "Hackeada" }),
        },
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaVagaNaoEncontrada);
    });

    test("Com etapa nula explícita", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga({});

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ etapa: null }),
        },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A etapa informada é inválida.",
        action:
          "Utilize uma das etapas: interessado, aplicado, em_processo, oferta, encerrado.",
        status_code: 400,
      });
    });

    test("Mudança de etapa gera evento automático", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga({});

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ etapa: "em_processo" }),
        },
      );
      expect(response.status).toBe(200);

      const eventosResponse = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        { headers: { Cookie: cookie } },
      );
      expect(eventosResponse.status).toBe(200);

      const eventos = await eventosResponse.json();
      expect(eventos).toHaveLength(1);
      expect(eventos[0].titulo).toBe("Movido para Em processo");
      expect(eventos[0].automatico).toBe(true);
      expect(eventos[0].vaga_id).toBe(createdVaga.id);
      expect(eventos[0].nota).toBeNull();
    });

    test("Atualização sem tocar a etapa não gera evento", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga({});

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ empresa: "Sem Movimento SA" }),
        },
      );
      expect(response.status).toBe(200);

      const eventosResponse = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        { headers: { Cookie: cookie } },
      );
      expect(await eventosResponse.json()).toEqual([]);
    });

    test("Enviar a mesma etapa não gera evento", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga({});

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ etapa: createdVaga.etapa }),
        },
      );
      expect(response.status).toBe(200);

      const eventosResponse = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        { headers: { Cookie: cookie } },
      );
      expect(await eventosResponse.json()).toEqual([]);
    });
  });
});
