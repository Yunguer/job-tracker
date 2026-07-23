import montaRobots from "lib/robots.js";

describe("montaRobots", () => {
  test("em produção libera o público e aponta o sitemap", () => {
    const txt = montaRobots("production");
    expect(txt).toContain("User-agent: *");
    expect(txt).toContain("Allow: /login");
    expect(txt).toContain("Disallow: /api");
    expect(txt).toContain("Allow: /cadastro");
    expect(txt).toContain("Disallow: /perfil");
    expect(txt).toContain("Disallow: /vagas");
    expect(txt).toContain(
      "Sitemap: https://job-tracker-beige-five.vercel.app/sitemap.xml",
    );
    expect(txt).not.toContain("Disallow: /\n");
  });

  test("fora de produção bloqueia tudo (protege previews)", () => {
    const txt = montaRobots("preview");
    expect(txt).toContain("User-agent: *");
    expect(txt).toContain("Disallow: /");
    expect(txt).not.toContain("Sitemap:");
  });
});
