import montaSitemap from "lib/sitemap.js";

describe("montaSitemap", () => {
  test("lista as URLs públicas absolutas", () => {
    const xml = montaSitemap();
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain(
      "<loc>https://job-tracker-beige-five.vercel.app/login</loc>",
    );
    expect(xml).toContain(
      "<loc>https://job-tracker-beige-five.vercel.app/cadastro</loc>",
    );
  });

  test("não lista páginas privadas", () => {
    const xml = montaSitemap();
    expect(xml).not.toContain("/perfil");
    expect(xml).not.toContain("/vagas");
  });
});
