import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const BASE = "https://job-tracker-beige-five.vercel.app";

describe("SEO das páginas", () => {
  describe("Páginas públicas indexáveis", () => {
    test("/login tem canonical, og:image absoluto e é indexável", async () => {
      const response = await fetch("http://localhost:3000/login");
      const html = await response.text();

      expect(html).toContain(`rel="canonical" href="${BASE}/login"`);
      expect(html).toContain(`property="og:image" content="${BASE}/og.png"`);
      expect(html).toContain(`property="og:url" content="${BASE}/login"`);
      expect(html).toContain(
        'name="twitter:card" content="summary_large_image"',
      );
      expect(html).toContain('name="robots" content="index, follow"');
    });

    test("/cadastro é indexável e aponta para seu próprio canonical", async () => {
      const response = await fetch("http://localhost:3000/cadastro");
      const html = await response.text();

      expect(html).toContain(`rel="canonical" href="${BASE}/cadastro"`);
      expect(html).toContain('name="robots" content="index, follow"');
    });

    test("login e cadastro têm descrições diferentes entre si", async () => {
      const login = await (await fetch("http://localhost:3000/login")).text();
      const cadastro = await (
        await fetch("http://localhost:3000/cadastro")
      ).text();

      const desc = (html) =>
        html.match(/name="description" content="([^"]*)"/)?.[1];

      expect(desc(login)).toBeTruthy();
      expect(desc(cadastro)).toBeTruthy();
      expect(desc(login)).not.toBe(desc(cadastro));
    });
  });

  describe("Páginas privadas nunca são indexadas", () => {
    test("o board (/) autenticado é noindex", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      const html = await response.text();

      expect(html).toContain('name="robots" content="noindex, nofollow"');
    });

    test("/perfil autenticado é noindex", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const response = await fetch("http://localhost:3000/perfil", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      const html = await response.text();

      expect(html).toContain('name="robots" content="noindex, nofollow"');
    });

    test("a página de uma vaga é noindex", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const vagaCriada = await orchestrator.createVaga(createdUser.id, {
        empresa: "SeoCorp",
        cargo: "Dev",
      });
      const response = await fetch(
        `http://localhost:3000/vagas/${vagaCriada.id}`,
        { headers: { Cookie: `session_id=${sessionObject.token}` } },
      );
      const html = await response.text();

      expect(html).toContain('name="robots" content="noindex, nofollow"');
    });
  });
});
