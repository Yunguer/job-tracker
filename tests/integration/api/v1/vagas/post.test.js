import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const respostaSemSessao = {
  name: "UnauthorizedError",
  message: "Usuário não possui sessão ativa.",
  action: "Verifique se este usuário está logado e tente novamente.",
  status_code: 401,
};

async function criaUsuarioLogado() {
  const createdUser = await orchestrator.createUser();
  const sessionObject = await orchestrator.createSession(createdUser.id);
  return { createdUser, cookie: `session_id=${sessionObject.token}` };
}

describe("POST /api/v1/vagas", () => {
  describe("Usuário anônimo", () => {
    test("retorna 401", async () => {
      const response = await fetch("http://localhost:3000/api/v1/vagas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ empresa: "ACME", cargo: "Dev" }),
      });
      expect(response.status).toBe(401);
      expect(await response.json()).toEqual(respostaSemSessao);
    });
  });

  describe("Usuário autenticado", () => {
    test("Com o mínimo (empresa e cargo): usa os defaults", async () => {
      const { createdUser, cookie } = await criaUsuarioLogado();

      const response = await fetch("http://localhost:3000/api/v1/vagas", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ empresa: "ACME", cargo: "Dev Backend" }),
      });
      expect(response.status).toBe(201);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        id: responseBody.id,
        user_id: createdUser.id,
        empresa: "ACME",
        cargo: "Dev Backend",
        descricao: null,
        link: null,
        etapa: "interessado",
        salario: null,
        local_modalidade: null,
        origem: null,
        data_aplicacao: null,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });
      expect(uuidVersion(responseBody.id)).toBe(4);
    });

    test("Com todos os campos", async () => {
      const { createdUser, cookie } = await criaUsuarioLogado();

      const response = await fetch("http://localhost:3000/api/v1/vagas", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({
          empresa: "Globex",
          cargo: "Engenheira de Software",
          descricao: "Vaga sênior com foco em backend.",
          link: "https://globex.example.com/vagas/123",
          etapa: "aplicado",
          salario: "R$ 8-10k",
          local_modalidade: "Remoto",
          origem: "LinkedIn",
          data_aplicacao: "2026-07-10",
        }),
      });
      expect(response.status).toBe(201);

      const responseBody = await response.json();
      expect(responseBody.user_id).toBe(createdUser.id);
      expect(responseBody.empresa).toBe("Globex");
      expect(responseBody.etapa).toBe("aplicado");
      expect(responseBody.salario).toBe("R$ 8-10k");
      expect(responseBody.local_modalidade).toBe("Remoto");
      expect(responseBody.origem).toBe("LinkedIn");
      expect(responseBody.data_aplicacao).toBe("2026-07-10");
    });

    test("Sem empresa", async () => {
      const { cookie } = await criaUsuarioLogado();

      const response = await fetch("http://localhost:3000/api/v1/vagas", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ cargo: "Dev" }),
      });
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A empresa é obrigatória.",
        action: "Informe a empresa da vaga.",
        status_code: 400,
      });
    });

    test("Sem cargo", async () => {
      const { cookie } = await criaUsuarioLogado();

      const response = await fetch("http://localhost:3000/api/v1/vagas", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ empresa: "ACME" }),
      });
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O cargo é obrigatório.",
        action: "Informe o cargo da vaga.",
        status_code: 400,
      });
    });

    test("Com etapa inválida", async () => {
      const { cookie } = await criaUsuarioLogado();

      const response = await fetch("http://localhost:3000/api/v1/vagas", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({
          empresa: "ACME",
          cargo: "Dev",
          etapa: "sonhando",
        }),
      });
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A etapa informada é inválida.",
        action:
          "Utilize uma das etapas: interessado, aplicado, em_processo, oferta, encerrado.",
        status_code: 400,
      });
    });

    test("Com link inválido (não-string)", async () => {
      const { cookie } = await criaUsuarioLogado();

      const response = await fetch("http://localhost:3000/api/v1/vagas", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ empresa: "ACME", cargo: "Dev", link: 123 }),
      });
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O campo link é inválido.",
        action: "Verifique o valor enviado e tente novamente.",
        status_code: 400,
      });
    });
  });
});
