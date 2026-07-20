import resumoDasVagas from "lib/resumoDasVagas.js";

// "YYYY-MM-DD" de N dias atrás, no fuso local (mesma conta do badge).
function dataLocalISO(diasAtras) {
  const data = new Date();
  data.setDate(data.getDate() - diasAtras);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

describe("resumoDasVagas", () => {
  test("lista vazia zera tudo", () => {
    const resumo = resumoDasVagas([]);

    expect(resumo.total).toBe(0);
    expect(resumo.ativas).toBe(0);
    expect(resumo.aplicadas).toBe(0);
    expect(resumo.esperaMaisLonga).toBeNull();
    expect(resumo.porEtapa).toEqual({
      interessado: 0,
      aplicado: 0,
      em_processo: 0,
      oferta: 0,
      encerrado: 0,
    });
  });

  test("conta as vagas por etapa", () => {
    const resumo = resumoDasVagas([
      { cargo: "A", empresa: "X", etapa: "interessado", data_aplicacao: null },
      { cargo: "B", empresa: "X", etapa: "aplicado", data_aplicacao: null },
      { cargo: "C", empresa: "X", etapa: "aplicado", data_aplicacao: null },
      { cargo: "D", empresa: "X", etapa: "encerrado", data_aplicacao: null },
    ]);

    expect(resumo.total).toBe(4);
    expect(resumo.porEtapa.aplicado).toBe(2);
    expect(resumo.porEtapa.encerrado).toBe(1);
    expect(resumo.porEtapa.oferta).toBe(0);
  });

  test("ativas não contam as encerradas", () => {
    const resumo = resumoDasVagas([
      { cargo: "A", empresa: "X", etapa: "oferta", data_aplicacao: null },
      { cargo: "B", empresa: "X", etapa: "encerrado", data_aplicacao: null },
      { cargo: "C", empresa: "X", etapa: "encerrado", data_aplicacao: null },
    ]);

    expect(resumo.total).toBe(3);
    expect(resumo.ativas).toBe(1);
  });

  test("aplicadas conta só quem tem data de aplicação", () => {
    const resumo = resumoDasVagas([
      {
        cargo: "A",
        empresa: "X",
        etapa: "aplicado",
        data_aplicacao: dataLocalISO(3),
      },
      { cargo: "B", empresa: "X", etapa: "interessado", data_aplicacao: null },
    ]);

    expect(resumo.aplicadas).toBe(1);
  });

  test("espera mais longa é a vaga ativa aplicada há mais tempo", () => {
    const resumo = resumoDasVagas([
      {
        cargo: "Recente",
        empresa: "Nova",
        etapa: "aplicado",
        data_aplicacao: dataLocalISO(2),
      },
      {
        cargo: "Antiga",
        empresa: "Velha",
        etapa: "em_processo",
        data_aplicacao: dataLocalISO(20),
      },
    ]);

    expect(resumo.esperaMaisLonga).toEqual({
      cargo: "Antiga",
      empresa: "Velha",
      dias: 20,
    });
  });

  test("espera mais longa ignora vagas encerradas", () => {
    const resumo = resumoDasVagas([
      {
        cargo: "Ativa",
        empresa: "Viva",
        etapa: "aplicado",
        data_aplicacao: dataLocalISO(5),
      },
      {
        cargo: "Morta",
        empresa: "Fim",
        etapa: "encerrado",
        data_aplicacao: dataLocalISO(90),
      },
    ]);

    expect(resumo.esperaMaisLonga.cargo).toBe("Ativa");
    expect(resumo.esperaMaisLonga.dias).toBe(5);
  });

  test("sem nenhuma vaga ativa com data, a espera é nula", () => {
    const resumo = resumoDasVagas([
      { cargo: "A", empresa: "X", etapa: "interessado", data_aplicacao: null },
    ]);

    expect(resumo.esperaMaisLonga).toBeNull();
  });

  test("data no futuro não vira espera negativa", () => {
    const resumo = resumoDasVagas([
      {
        cargo: "Futura",
        empresa: "X",
        etapa: "aplicado",
        data_aplicacao: dataLocalISO(-5),
      },
    ]);

    expect(resumo.esperaMaisLonga).toBeNull();
  });
});
