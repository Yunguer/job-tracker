import { diasDesdeAplicacao, frasePorDias } from "lib/tempoDeAplicacao.js";

function dataLocalISO(diasAtras) {
  const data = new Date();
  data.setDate(data.getDate() - diasAtras);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

describe("diasDesdeAplicacao", () => {
  test("conta os dias desde a aplicação", () => {
    expect(diasDesdeAplicacao(dataLocalISO(7))).toBe(7);
  });

  test("hoje é zero", () => {
    expect(diasDesdeAplicacao(dataLocalISO(0))).toBe(0);
  });

  test("sem data, devolve null", () => {
    expect(diasDesdeAplicacao(null)).toBeNull();
  });

  test("data no futuro devolve null", () => {
    expect(diasDesdeAplicacao(dataLocalISO(-3))).toBeNull();
  });
});

describe("frasePorDias", () => {
  test("zero dias vira hoje", () => {
    expect(frasePorDias(0)).toBe("hoje");
  });

  test("um dia fica no singular", () => {
    expect(frasePorDias(1)).toBe("há 1 dia");
  });

  test("vários dias ficam no plural", () => {
    expect(frasePorDias(12)).toBe("há 12 dias");
  });
});
