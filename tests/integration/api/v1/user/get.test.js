import setCookieParser from "set-cookie-parser";
import orchestrator from "tests/orchestrator.js";
import session from "models/session.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/user", () => {
  describe("Usuário anônimo", () => {
    test("Sem cookie: responde 200 com user null", async () => {
      const response = await fetch("http://localhost:3000/api/v1/user");
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ user: null });
    });

    test("Com token inexistente: responde 200 com user null", async () => {
      const response = await fetch("http://localhost:3000/api/v1/user", {
        headers: { Cookie: `session_id=${"f".repeat(96)}` },
      });
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ user: null });
    });
  });

  describe("Usuário com sessão válida", () => {
    test("Retorna o usuário, renova a sessão e não cacheia", async () => {
      const createdUser = await orchestrator.createUser({
        username: "QuemSouEu",
        email: "quemsoueu@curso.dev",
      });
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/api/v1/user", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        user: {
          id: createdUser.id,
          username: "QuemSouEu",
          email: "quemsoueu@curso.dev",
          created_at: responseBody.user.created_at,
          updated_at: responseBody.user.updated_at,
        },
      });
      // O hash da senha nunca aparece.
      expect(responseBody.user.password).toBeUndefined();

      // Sessão renovada: cookie novo com o mesmo token.
      const parsedSetCookie = setCookieParser.parse(
        response.headers.getSetCookie(),
        { map: true },
      );
      expect(parsedSetCookie.session_id.value).toBe(sessionObject.token);
      expect(parsedSetCookie.session_id.httpOnly).toBe(true);

      // Dados de sessão nunca são cacheados.
      expect(response.headers.get("Cache-Control")).toBe(
        "no-store, no-cache, max-age=0, must-revalidate",
      );
    });

    test("Com sessão expirada: responde 200 com user null", async () => {
      const createdUser = await orchestrator.createUser({
        email: "sessao.expirada@curso.dev",
      });
      const sessionObject = await orchestrator.createSession(createdUser.id);
      await session.expireById(sessionObject.id);

      const response = await fetch("http://localhost:3000/api/v1/user", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ user: null });
    });
  });
});
