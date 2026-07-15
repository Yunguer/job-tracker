import { ETAPAS, ETAPAS_LEGIVEIS } from "lib/etapas.js";
import vaga from "models/vaga.js";

describe("lib/etapas", () => {
  test("expõe as 5 etapas na ordem do board, em sincronia com o model", () => {
    expect(ETAPAS).toEqual([
      "interessado",
      "aplicado",
      "em_processo",
      "oferta",
      "encerrado",
    ]);

    // O model importa as MESMAS constantes (mesma referência): impossível
    // dessincronizar UI e banco.
    expect(vaga.ETAPAS).toBe(ETAPAS);
    expect(Object.keys(ETAPAS_LEGIVEIS)).toEqual(ETAPAS);
  });
});
