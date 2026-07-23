import Head from "next/head";
import { urlAbsoluta } from "lib/siteUrl.js";

// Único emissor de <head> específico de página no projeto: title, description,
// canonical, Open Graph, Twitter e robots — as cinco tags que precisam
// concordar entre si vivem num lugar só (mesma lógica do lib/tempoDeAplicacao).
// indexavel é OPT-IN: sem a prop, a página nasce noindex — uma página privada
// nova fica fora do Google mesmo se quem a escreveu não pensar em SEO.
export default function Metadados({
  titulo,
  descricao,
  caminho,
  indexavel = false,
}) {
  const tituloCompleto = `${titulo} · Job Tracker`;
  const url = urlAbsoluta(caminho);
  const imagem = urlAbsoluta("/og.png");
  const robots = indexavel ? "index, follow" : "noindex, nofollow";

  return (
    <Head>
      <title>{tituloCompleto}</title>
      <meta name="description" content={descricao} />
      <meta name="robots" content={robots} />
      <link rel="canonical" href={url} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Job Tracker" />
      <meta property="og:locale" content="pt_BR" />
      <meta property="og:title" content={tituloCompleto} />
      <meta property="og:description" content={descricao} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={imagem} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={tituloCompleto} />
      <meta name="twitter:description" content={descricao} />
      <meta name="twitter:image" content={imagem} />
    </Head>
  );
}
