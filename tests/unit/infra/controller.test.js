import controller from "infra/controller.js";
import { ServiceError } from "infra/errors.js";

describe("controller.errorHandlers.onError", () => {
  test("preserva status e corpo de ServiceError (503)", () => {
    const error = new ServiceError({
      message: "Erro ao conectar ou consultar o banco de dados.",
    });
    const response = createResponseMock();

    controller.errorHandlers.onError(error, {}, response);

    expect(response.statusCode).toBe(503);
    expect(response.body).toEqual({
      name: "ServiceError",
      message: "Erro ao conectar ou consultar o banco de dados.",
      action: "Verifique se o serviço está disponível.",
      status_code: 503,
    });
  });
});

// Mock mínimo de response: captura status e o corpo já serializado (toJSON aplicado),
// como o res.json real faria.
function createResponseMock() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = JSON.parse(JSON.stringify(payload));
    },
  };
}
