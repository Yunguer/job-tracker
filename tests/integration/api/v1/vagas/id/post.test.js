import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

describe("POST /api/v1/vagas/[id]", () => {
  describe("Usuário anônimo", () => {
    test("retorna 405 com erro padronizado", async () => {
      const response = await fetch(
        "http://localhost:3000/api/v1/vagas/00000000-0000-4000-8000-000000000000",
        { method: "POST" },
      );
      expect(response.status).toBe(405);

      expect(await response.json()).toEqual({
        name: "MethodNotAllowedError",
        message: "Método não permitido para este endpoint.",
        action:
          "Verifique se o método HTTP enviado é válido para este endpoint.",
        status_code: 405,
      });
    });
  });
});
