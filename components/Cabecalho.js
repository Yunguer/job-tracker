import fetcher from "lib/fetcher.js";

// Cabeçalho do app logado: marca, nome do usuário e sair.
export default function Cabecalho({ usuario }) {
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
      <h1 className="text-lg font-bold">Job Tracker</h1>
      <div className="flex items-center gap-4">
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
