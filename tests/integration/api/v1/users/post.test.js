import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/users", () => {
  describe("Usuário anônimo", () => {
    test("Com dados únicos e válidos (email normalizado para minúsculas)", async () => {
      const response = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "Yunguer",
          email: "Yunguer@Curso.dev",
          password: "senha123",
        }),
      });
      expect(response.status).toBe(201);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        id: responseBody.id,
        username: "Yunguer",
        email: "yunguer@curso.dev",
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();
      // O hash da senha nunca deve ser exposto na resposta da API.
      expect(responseBody.password).toBeUndefined();
    });

    test("Com email duplicado (case-insensitive)", async () => {
      const primeiraResposta = await fetch(
        "http://localhost:3000/api/v1/users",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: "primeiro",
            email: "duplicado@curso.dev",
            password: "senha123",
          }),
        },
      );
      expect(primeiraResposta.status).toBe(201);

      const segundaResposta = await fetch(
        "http://localhost:3000/api/v1/users",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: "segundo",
            email: "Duplicado@curso.dev",
            password: "outrasenha",
          }),
        },
      );
      expect(segundaResposta.status).toBe(400);

      const segundoBody = await segundaResposta.json();
      expect(segundoBody).toEqual({
        name: "ValidationError",
        message: "O email informado já está sendo utilizado.",
        action: "Utilize outro email para realizar o cadastro.",
        status_code: 400,
      });
    });

    test("Com username duplicado (case-insensitive)", async () => {
      const primeiraResposta = await fetch(
        "http://localhost:3000/api/v1/users",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: "Fulano",
            email: "fulano1@curso.dev",
            password: "senha123",
          }),
        },
      );
      expect(primeiraResposta.status).toBe(201);

      const segundaResposta = await fetch(
        "http://localhost:3000/api/v1/users",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: "fulano",
            email: "fulano2@curso.dev",
            password: "senha123",
          }),
        },
      );
      expect(segundaResposta.status).toBe(400);

      const segundoBody = await segundaResposta.json();
      expect(segundoBody).toEqual({
        name: "ValidationError",
        message: "O username informado já está sendo utilizado.",
        action: "Utilize outro username para realizar o cadastro.",
        status_code: 400,
      });
    });

    test("Sem username", async () => {
      const response = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "semusername@curso.dev",
          password: "senha123",
        }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O username é obrigatório.",
        action: "Informe um username para realizar o cadastro.",
        status_code: 400,
      });
    });

    test("Sem email", async () => {
      const response = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "sememail",
          password: "senha123",
        }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O email é obrigatório.",
        action: "Informe um email para realizar o cadastro.",
        status_code: 400,
      });
    });

    test("Sem senha", async () => {
      const response = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "semsenha",
          email: "semsenha@curso.dev",
        }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "A senha é obrigatória.",
        action: "Informe uma senha para realizar o cadastro.",
        status_code: 400,
      });
    });

    test("Com username acima de 30 caracteres", async () => {
      const response = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "a".repeat(31),
          email: "usernamelongo@curso.dev",
          password: "senha123",
        }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O username deve ter no máximo 30 caracteres.",
        action: "Escolha um username mais curto.",
        status_code: 400,
      });
    });

    test("Com email sem arroba", async () => {
      const response = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "emailinvalido",
          email: "email-invalido.curso.dev",
          password: "senha123",
        }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O email informado é inválido.",
        action: "Verifique se o email está digitado corretamente.",
        status_code: 400,
      });
    });

    test("Sem corpo na requisição", async () => {
      const response = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O username é obrigatório.",
        action: "Informe um username para realizar o cadastro.",
        status_code: 400,
      });
    });

    test("Com requisições simultâneas idênticas (corrida de duplicado)", async () => {
      const payload = {
        username: "corrida",
        email: "corrida@curso.dev",
        password: "senha123",
      };

      const [resposta1, resposta2] = await Promise.all([
        fetch("http://localhost:3000/api/v1/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }),
        fetch("http://localhost:3000/api/v1/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }),
      ]);

      const statuses = [resposta1.status, resposta2.status].sort();
      expect(statuses).toEqual([201, 400]);

      const respostaDuplicada =
        resposta1.status === 400 ? resposta1 : resposta2;
      const corpoDuplicado = await respostaDuplicada.json();
      expect(corpoDuplicado.name).toBe("ValidationError");
      expect(corpoDuplicado.status_code).toBe(400);
      expect(corpoDuplicado.message).toMatch(/já está sendo utilizado\.$/);
    });

    test("Com username não-string", async () => {
      const response = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: 123,
          email: "naostring@curso.dev",
          password: "senha123",
        }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O username é obrigatório.",
        action: "Informe um username para realizar o cadastro.",
        status_code: 400,
      });
    });

    test("Com senha não-string", async () => {
      const response = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "senhanumerica",
          email: "senhanumerica@curso.dev",
          password: 12345678,
        }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "A senha é obrigatória.",
        action: "Informe uma senha para realizar o cadastro.",
        status_code: 400,
      });
    });
  });
});
