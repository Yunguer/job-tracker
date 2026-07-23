import { urlAbsoluta } from "lib/siteUrl.js";

// Cada branch vira um deploy de preview na Vercel com URL própria. Fora de
// produção respondemos Disallow: / — previews não competem com a produção no
// Google nem vazam para busca. Em produção liberamos só o que é público.
export default function montaRobots(env) {
  if (env !== "production") {
    return ["User-agent: *", "Disallow: /", ""].join("\n");
  }

  return [
    "User-agent: *",
    "Allow: /login",
    "Allow: /cadastro",
    "Disallow: /api",
    "Disallow: /perfil",
    "Disallow: /vagas",
    `Sitemap: ${urlAbsoluta("/sitemap.xml")}`,
    "",
  ].join("\n");
}
