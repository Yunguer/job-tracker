import { Html, Head, Main, NextScript } from "next/document";

// Aplica o tema salvo ANTES da hidratação — sem flash de tema errado.
// Sem preferência salva, segue o prefers-color-scheme do sistema.
const scriptTema = `(function () {
  try {
    var tema = localStorage.getItem("tema");
    if (!tema) {
      tema = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "escuro"
        : "claro";
    }
    if (tema === "escuro") document.documentElement.classList.add("dark");
  } catch (e) {}
})();`;

export default function Document() {
  return (
    <Html lang="pt-BR">
      <Head>
        <link rel="icon" href="/icone.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta
          name="theme-color"
          content="#fbfbfc"
          media="(prefers-color-scheme: light)"
        />
        <meta
          name="theme-color"
          content="#0e0f13"
          media="(prefers-color-scheme: dark)"
        />
      </Head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
