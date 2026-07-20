import { useState } from "react";
import fetcher from "lib/fetcher.js";
import { Campo } from "components/FormularioAuth.js";
import useEscapeKey from "lib/useEscapeKey.js";

// Exclusão da própria conta (LGPD). A confirmação é digitar o próprio
// nome de usuário — funciona para conta com senha e para conta do Google
// (que tem senha aleatória que o dono nunca viu). Sucesso recarrega no
// /login: a sessão já morreu no servidor.
export default function ModalExcluirConta({ username, aoFechar }) {
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState("");
  const [excluindo, setExcluindo] = useState(false);

  useEscapeKey(aoFechar);

  const podeExcluir = confirmacao === username && !excluindo;

  async function onSubmit(event) {
    event.preventDefault();
    setErro("");
    setExcluindo(true);

    try {
      await fetcher("/api/v1/user", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmacao }),
      });
    } catch (e) {
      setErro(e.body?.message || "Não foi possível excluir a conta.");
      setExcluindo(false);
      return;
    }

    window.location.href = "/login";
  }

  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) aoFechar();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-excluir-conta"
        className="w-full max-w-sm rounded-2xl border border-borda bg-superficie p-6 shadow-xl"
      >
        <h2 id="titulo-excluir-conta" className="text-lg font-bold">
          Excluir conta
        </h2>
        <p className="mt-2 text-sm text-suave">
          Isso apaga sua conta, todas as suas vagas e toda a linha do tempo, sem
          volta.
        </p>
        <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4">
          <Campo
            id="confirmacao"
            rotulo={`Digite ${username} para confirmar`}
            type="text"
            value={confirmacao}
            onChange={setConfirmacao}
            autoComplete="off"
          />
          {erro ? <p className="text-sm text-perigo">{erro}</p> : null}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={aoFechar}
              disabled={excluindo}
              className="rounded-lg px-4 py-2 text-sm text-suave transition-colors hover:bg-superficie-2 hover:text-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!podeExcluir}
              className="rounded-lg bg-perigo px-5 py-2 text-sm font-medium text-white transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-perigo focus-visible:ring-offset-2 focus-visible:ring-offset-superficie disabled:opacity-50"
            >
              {excluindo ? "Excluindo…" : "Excluir minha conta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
