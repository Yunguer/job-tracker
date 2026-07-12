import { version as uuidVersion } from "uuid";
import setCookieParser from "set-cookie-parser";
import orchestrator from "tests/orchestrator.js";
import session from "models/session.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const respostaAutenticacaoInvalida = {
  name: "UnauthorizedError",
  message: "Dados de autenticação não conferem.",
  action: "Verifique se os dados enviados estão corretos.",
  status_code: 401,
};

describe("POST /api/v1/sessions", () => {
  describe("Usuário anônimo", () => {
    test("Com email inexistente", async () => {
      const response = await fetch("http://localhost:3000/api/v1/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "email.inexistente@curso.dev",
          password: "senha-qualquer",
        }),
      });
      expect(response.status).toBe(401);

      const responseBody = await response.json();
      expect(responseBody).toEqual(respostaAutenticacaoInvalida);
    });

    test("Com senha incorreta", async () => {
      await orchestrator.createUser({
        email: "senha.incorreta@curso.dev",
        password: "senha-correta",
      });

      const response = await fetch("http://localhost:3000/api/v1/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "senha.incorreta@curso.dev",
          password: "senha-ERRADA",
        }),
      });
      expect(response.status).toBe(401);

      const responseBody = await response.json();
      // Mensagem idêntica à de email inexistente (não vaza qual campo falhou).
      expect(responseBody).toEqual(respostaAutenticacaoInvalida);
    });

    test("Sem corpo na requisição", async () => {
      const response = await fetch("http://localhost:3000/api/v1/sessions", {
        method: "POST",
      });
      expect(response.status).toBe(401);

      const responseBody = await response.json();
      expect(responseBody).toEqual(respostaAutenticacaoInvalida);
    });

    test("Com dados corretos", async () => {
      const createdUser = await orchestrator.createUser({
        email: "login.correto@curso.dev",
        password: "senha-correta",
      });

      const response = await fetch("http://localhost:3000/api/v1/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "login.correto@curso.dev",
          password: "senha-correta",
        }),
      });
      expect(response.status).toBe(201);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        id: responseBody.id,
        token: responseBody.token,
        user_id: createdUser.id,
        expires_at: responseBody.expires_at,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(responseBody.token).toHaveLength(96);
      expect(Date.parse(responseBody.expires_at)).not.toBeNaN();
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      // A sessão expira ~30 dias no futuro.
      const diff =
        Date.parse(responseBody.expires_at) -
        Date.parse(responseBody.created_at);
      expect(diff).toBeGreaterThan(session.EXPIRATION_IN_MILLISECONDS - 10000);
      expect(diff).toBeLessThan(session.EXPIRATION_IN_MILLISECONDS + 10000);

      // O cookie de sessão foi setado corretamente.
      const parsedSetCookie = setCookieParser.parse(
        response.headers.getSetCookie(),
        { map: true },
      );
      expect(parsedSetCookie.session_id).toEqual({
        name: "session_id",
        value: responseBody.token,
        maxAge: session.EXPIRATION_IN_MILLISECONDS / 1000,
        path: "/",
        httpOnly: true,
        sameSite: "Lax",
      });
    });
  });
});
