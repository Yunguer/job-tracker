import Link from "next/link";
import fetcher from "lib/fetcher.js";
import useTema from "lib/useTema.js";
import { IconeLua, IconeSol } from "components/IconesTema.js";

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
            className="rounded-md text-sm text-suave transition-colors hover:text-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento"
          >
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}
