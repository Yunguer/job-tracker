import { urlAbsoluta } from "lib/siteUrl.js";

// Conjunto honesto de páginas públicas hoje: só login e cadastro. Quando a
// landing pública em / existir, ela entra aqui.
const CAMINHOS_PUBLICOS = ["/login", "/cadastro"];

export default function montaSitemap() {
  const urls = CAMINHOS_PUBLICOS.map(
    (caminho) => `  <url>\n    <loc>${urlAbsoluta(caminho)}</loc>\n  </url>`,
  ).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
