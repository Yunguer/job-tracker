import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

describe("DELETE /api/v1/vagas", () => {
  describe("Usuário anônimo", () => {
    test("retorna 405 com erro padronizado", async () => {
      const response = await fetch("http://localhost:3000/api/v1/vagas", {
        method: "DELETE",
      });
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
