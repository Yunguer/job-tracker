import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

describe("Assets estáticos", () => {
  const casos = [
    ["/favicon.ico", "image"],
    ["/icone.svg", "svg"],
    ["/apple-touch-icon.png", "image/png"],
    ["/icone-192.png", "image/png"],
    ["/icone-512.png", "image/png"],
    ["/og.png", "image/png"],
  ];

  test.each(casos)(
    "%s responde 200 com content-type de imagem",
    async (caminho, tipoEsperado) => {
      const response = await fetch(`http://localhost:3000${caminho}`);
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toContain(tipoEsperado);
    },
  );

  test("/site.webmanifest é JSON com o nome do app", async () => {
    const response = await fetch("http://localhost:3000/site.webmanifest");
    expect(response.status).toBe(200);
    const corpo = await response.json();
    expect(corpo.name).toContain("Job Tracker");
    expect(Array.isArray(corpo.icons)).toBe(true);
  });
});
