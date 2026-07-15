import Link from "next/link";
import fetcher from "lib/fetcher.js";

// Cabeçalho das páginas logadas: marca (link p/ o board), ação primária
// opcional (nova vaga, só no board), usuário e sair.
export default function Cabecalho({ usuario, onNovaVaga }) {
  async function sair() {
    try {
      await fetcher("/api/v1/sessions", { method: "DELETE" });
    } catch {
      // Sessão já inválida no servidor; segue para o login do mesmo jeito.
    }
    window.location.href = "/login";
  }

  return (
    <header className="flex items-center justify-between px-6 py-4">
      <Link href="/" className="text-lg font-bold">
        Job Tracker
      </Link>
      <div className="flex items-center gap-4">
        {onNovaVaga ? (
          <button
            type="button"
            onClick={onNovaVaga}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            + Nova vaga
          </button>
        ) : null}
        <span className="text-sm text-slate-600">{usuario.username}</span>
        <button
          type="button"
          onClick={sair}
          className="text-sm text-slate-600 transition-colors hover:text-slate-900"
        >
          Sair
        </button>
      </div>
    </header>
  );
}
