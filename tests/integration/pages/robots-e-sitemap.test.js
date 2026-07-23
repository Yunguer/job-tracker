import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

describe("Rotas de crawler", () => {
  test("/robots.txt responde texto plano com User-agent", async () => {
    const response = await fetch("http://localhost:3000/robots.txt");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/plain");
    const txt = await response.text();
    expect(txt).toContain("User-agent: *");
  });

  test("/sitemap.xml responde XML com as URLs públicas", async () => {
    const response = await fetch("http://localhost:3000/sitemap.xml");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("xml");
    const xml = await response.text();
    expect(xml).toContain("/login");
    expect(xml).toContain("/cadastro");
    expect(xml).not.toContain("/perfil");
  });
});
