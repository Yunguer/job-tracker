// Fonte única da URL absoluta do site. Canonical, og:url, og:image e o
// Sitemap: do robots.txt saem todos daqui — o domínio nunca é escrito solto
// em outro lugar. Comprar um domínio = mudar NEXT_PUBLIC_SITE_URL na Vercel.
const FALLBACK = "https://job-tracker-beige-five.vercel.app";

export function baseDoSite() {
  const bruta = process.env.NEXT_PUBLIC_SITE_URL || FALLBACK;
  return bruta.replace(/\/+$/, "");
}

export function urlAbsoluta(caminho) {
  const semBarra = caminho.replace(/^\/+/, "");
  return `${baseDoSite()}/${semBarra}`;
}
