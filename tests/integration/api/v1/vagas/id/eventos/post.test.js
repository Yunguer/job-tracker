import { version as uuidVersion } from "uuid";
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

function dataLocalDeHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

describe("POST /api/v1/vagas/[id]/eventos", () => {
  describe("Usuário anônimo", () => {
    test("retorna 401", async () => {
      const response = await fetch(
        "http://localhost:3000/api/v1/vagas/00000000-0000-4000-8000-000000000000/eventos",
        { method: "POST" },
      );
      expect(response.status).toBe(401);
    });
  });

  describe("Usuário autenticado", () => {
    test("Com dados válidos completos", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga();

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({
            titulo: "Teste técnico enviado",
            nota: "Prazo de 5 dias",
            data_evento: "2026-07-10",
          }),
        },
      );
      expect(response.status).toBe(201);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        id: responseBody.id,
        vaga_id: createdVaga.id,
        titulo: "Teste técnico enviado",
        nota: "Prazo de 5 dias",
        data_evento: "2026-07-10",
        automatico: false,
        created_at: responseBody.created_at,
      });
      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
    });

    test("Só com título: nota nula e data_evento de hoje", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga();

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ titulo: "Call com RH" }),
        },
      );
      expect(response.status).toBe(201);

      const responseBody = await response.json();
      expect(responseBody.titulo).toBe("Call com RH");
      expect(responseBody.nota).toBeNull();
      expect(responseBody.data_evento).toBe(dataLocalDeHoje());
      expect(responseBody.automatico).toBe(false);
    });

    test("Título com espaços nas pontas é aparado", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga();

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ titulo: "  Proposta recebida  " }),
        },
      );
      expect(response.status).toBe(201);

      const responseBody = await response.json();
      expect(responseBody.titulo).toBe("Proposta recebida");
    });

    test("Sem título", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga();

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ nota: "sem título" }),
        },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O título é obrigatório.",
        action: "Informe o título do evento.",
        status_code: 400,
      });
    });

    test("Com título só de espaços", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga();

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ titulo: "   " }),
        },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O título é obrigatório.",
        action: "Informe o título do evento.",
        status_code: 400,
      });
    });

    test("Com título não-string", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga();

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ titulo: 123 }),
        },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O título é obrigatório.",
        action: "Informe o título do evento.",
        status_code: 400,
      });
    });

    test("Com título acima de 100 caracteres", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga();

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ titulo: "a".repeat(101) }),
        },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O título deve ter no máximo 100 caracteres.",
        action: "Use um título mais curto.",
        status_code: 400,
      });
    });

    test("Com nota não-string", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga();

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ titulo: "Válido", nota: 123 }),
        },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O campo nota é inválido.",
        action: "Verifique o valor enviado e tente novamente.",
        status_code: 400,
      });
    });

    test("Com data_evento inválida", async () => {
      const { createdVaga, cookie } = await criaUsuarioComVaga();

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${createdVaga.id}/eventos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ titulo: "Válido", data_evento: "10/07/2026" }),
        },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A data do evento é inválida.",
        action: "Use o formato AAAA-MM-DD.",
        status_code: 400,
      });
    });

    test("Em vaga de outro usuário: 404", async () => {
      const dono = await orchestrator.createUser();
      const vagaDoDono = await orchestrator.createVaga(dono.id);

      const intruso = await orchestrator.createUser();
      const sessaoIntruso = await orchestrator.createSession(intruso.id);

      const response = await fetch(
        `http://localhost:3000/api/v1/vagas/${vagaDoDono.id}/eventos`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${sessaoIntruso.token}`,
          },
          body: JSON.stringify({ titulo: "Invasão" }),
        },
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaVagaNaoEncontrada);
    });

    test("Em vaga inexistente: 404", async () => {
      const { cookie } = await criaUsuarioComVaga();

      const response = await fetch(
        "http://localhost:3000/api/v1/vagas/00000000-0000-4000-8000-000000000000/eventos",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ titulo: "Fantasma" }),
        },
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaVagaNaoEncontrada);
    });

    test("Com id malformado: 404", async () => {
      const { cookie } = await criaUsuarioComVaga();

      const response = await fetch(
        "http://localhost:3000/api/v1/vagas/nao-e-uuid/eventos",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify({ titulo: "Malformado" }),
        },
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual(respostaVagaNaoEncontrada);
    });
  });
});
