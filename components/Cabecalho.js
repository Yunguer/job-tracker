import Link from "next/link";
import fetcher from "lib/fetcher.js";
import useTema from "lib/useTema.js";

// Cabeçalho das páginas logadas: marca (link p/ o board), ação primária
// opcional (nova vaga, só no board), tema, usuário e sair.
export default function Cabecalho({ usuario, onNovaVaga }) {
  const { temaEscuro, alternarTema } = useTema();

  async function sair() {
    try {
      await fetcher("/api/v1/sessions", { method: "DELETE" });
    } catch {
      // Sessão já inválida no servidor; segue para o login do mesmo jeito.
    }
    window.location.href = "/login";
  }

  return (
    <header className="sticky top-0 z-10 border-b border-borda bg-fundo/80 backdrop-blur">
      <div className="flex h-14 items-center justify-between px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-[1.0625rem] font-bold tracking-[-0.02em] text-principal"
        >
          <span
            aria-hidden="true"
            className="h-3 w-3 rounded-[3px] bg-acento"
          />
          Job Tracker
        </Link>
        <div className="flex items-center gap-3">
          {onNovaVaga ? (
            <button
              type="button"
              onClick={onNovaVaga}
              className="rounded-lg bg-acento px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento focus-visible:ring-offset-2 focus-visible:ring-offset-fundo active:scale-[0.98]"
            >
              + Nova vaga
            </button>
          ) : null}
          <span aria-hidden="true" className="h-5 w-px bg-borda" />
          <span className="text-sm text-suave">{usuario.username}</span>
          <button
            type="button"
            onClick={alternarTema}
            aria-label="Alternar tema"
            className="flex h-8 w-8 items-center justify-center rounded-md text-suave transition-colors hover:bg-superficie-2 hover:text-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento"
          >
            {temaEscuro ? <IconeSol /> : <IconeLua />}
          </button>
          <button
            type="button"
            onClick={sair}
            className="text-sm text-suave transition-colors hover:text-principal"
          >
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}

function IconeSol() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function IconeLua() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  );
}
