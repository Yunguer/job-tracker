import setCookieParser from "set-cookie-parser";
import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("DELETE /api/v1/sessions", () => {
  describe("Usuário com sessão válida", () => {
    test("Faz logout (expira a sessão e limpa o cookie)", async () => {
      const createdUser = await orchestrator.createUser({
        email: "logout@curso.dev",
        password: "senha-correta",
      });
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/api/v1/sessions", {
        method: "DELETE",
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody.id).toBe(sessionObject.id);
      // A sessão passou a estar expirada (data no passado).
      expect(Date.parse(responseBody.expires_at)).toBeLessThan(Date.now());

      // O cookie foi invalidado.
      const parsedSetCookie = setCookieParser.parse(
        response.headers.getSetCookie(),
        { map: true },
      );
      expect(parsedSetCookie.session_id.value).toBe("invalid");
      expect(parsedSetCookie.session_id.maxAge).toBe(-1);

      // A sessão não identifica mais um usuário (o "quem sou eu" volta vazio).
      const followUp = await fetch("http://localhost:3000/api/v1/user", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(followUp.status).toBe(200);
      expect(await followUp.json()).toEqual({ user: null });
    });
  });

  describe("Usuário anônimo", () => {
    test("Sem cookie de sessão", async () => {
      const response = await fetch("http://localhost:3000/api/v1/sessions", {
        method: "DELETE",
      });
      expect(response.status).toBe(401);

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        name: "UnauthorizedError",
        message: "Usuário não possui sessão ativa.",
        action: "Verifique se este usuário está logado e tente novamente.",
        status_code: 401,
      });
    });
  });
});
