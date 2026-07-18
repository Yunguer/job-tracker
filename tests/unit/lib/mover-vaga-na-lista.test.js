import moverVagaNaLista from "lib/moverVagaNaLista.js";

describe("moverVagaNaLista", () => {
  const lista = [
    { id: "a", etapa: "interessado", cargo: "Dev A" },
    { id: "b", etapa: "aplicado", cargo: "Dev B" },
  ];

  test("troca a etapa da vaga alvo sem tocar as demais", () => {
    const resultado = moverVagaNaLista(lista, "a", "oferta");

    expect(resultado[0]).toEqual({ id: "a", etapa: "oferta", cargo: "Dev A" });
    expect(resultado[1]).toEqual(lista[1]);
  });

  test("não muta a lista original", () => {
    moverVagaNaLista(lista, "a", "encerrado");

    expect(lista[0].etapa).toBe("interessado");
  });

  test("id desconhecido devolve lista nova com o mesmo conteúdo", () => {
    const resultado = moverVagaNaLista(lista, "nao-existe", "oferta");

    expect(resultado).not.toBe(lista);
    expect(resultado).toEqual(lista);
  });
});
