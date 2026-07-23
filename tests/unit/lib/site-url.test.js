import { baseDoSite, urlAbsoluta } from "lib/siteUrl.js";

describe("siteUrl", () => {
  const original = process.env.NEXT_PUBLIC_SITE_URL;
  afterEach(() => {
    if (original === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = original;
  });

  test("sem env var, usa o fallback de produção", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(baseDoSite()).toBe("https://job-tracker-beige-five.vercel.app");
  });

  test("remove a barra final da env var", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://exemplo.com/";
    expect(baseDoSite()).toBe("https://exemplo.com");
  });

  test("urlAbsoluta junta base e caminho com uma barra só", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://exemplo.com";
    expect(urlAbsoluta("/login")).toBe("https://exemplo.com/login");
  });

  test("urlAbsoluta não duplica barra quando a base termina em / e o caminho começa com /", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://exemplo.com/";
    expect(urlAbsoluta("/login")).toBe("https://exemplo.com/login");
  });

  test("urlAbsoluta aceita caminho sem barra inicial", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://exemplo.com";
    expect(urlAbsoluta("sitemap.xml")).toBe("https://exemplo.com/sitemap.xml");
  });
});
