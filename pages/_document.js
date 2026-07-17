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
        <meta
          name="description"
          content="Acompanhe suas candidaturas de emprego em um quadro kanban."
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
