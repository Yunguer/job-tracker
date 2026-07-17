import { useState } from "react";
import fetcher from "lib/fetcher.js";
import { Campo } from "components/FormularioAuth.js";
import useEscapeKey from "lib/useEscapeKey.js";

// Modal de nova vaga (sheet em tela cheia no mobile): só o essencial para
// criar o card — os demais campos são editados na página de detalhe.
export default function VagaForm({ aoFechar, aoCriar }) {
  const [empresa, setEmpresa] = useState("");
  const [cargo, setCargo] = useState("");
  const [link, setLink] = useState("");
  const [dataAplicacao, setDataAplicacao] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Esc fecha o modal (clique no fundo também, via onMouseDown abaixo).
  useEscapeKey(aoFechar);

  async function onSubmit(event) {
    event.preventDefault();
    setErro("");
    setEnviando(true);

    try {
      await fetcher("/api/v1/vagas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          empresa,
          cargo,
          link: link || null,
          data_aplicacao: dataAplicacao || null,
        }),
      });
    } catch (e) {
      setErro(e.body?.message || "Não foi possível criar a vaga.");
      setEnviando(false);
      return;
    }
    // Vaga criada: falha na revalidação não pode reabrir como erro do form.
    await aoCriar().catch(() => {});
    aoFechar();
  }

  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center bg-black/50 backdrop-blur-sm sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) aoFechar();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-nova-vaga"
        className="h-full w-full overflow-y-auto bg-superficie p-6 sm:h-auto sm:max-w-md sm:rounded-2xl sm:border sm:border-borda sm:shadow-xl"
      >
        <h2 id="titulo-nova-vaga" className="text-lg font-bold text-principal">
          Nova vaga
        </h2>
        <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4">
          <Campo
            id="empresa"
            rotulo="Empresa"
            type="text"
            value={empresa}
            onChange={setEmpresa}
          />
          <Campo
            id="cargo"
            rotulo="Cargo"
            type="text"
            value={cargo}
            onChange={setCargo}
          />
          <Campo
            id="link"
            rotulo="Link da vaga (opcional)"
            type="url"
            value={link}
            onChange={setLink}
            required={false}
          />
          <Campo
            id="data_aplicacao"
            rotulo="Data da aplicação (opcional)"
            type="date"
            value={dataAplicacao}
            onChange={setDataAplicacao}
            required={false}
          />
          {erro ? <p className="text-sm text-perigo">{erro}</p> : null}
          <div className="mt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={aoFechar}
              disabled={enviando}
              className="rounded-lg px-4 py-2 text-sm text-suave transition-colors hover:bg-superficie-2 hover:text-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="rounded-lg bg-acento px-5 py-2 text-sm font-medium text-white transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento focus-visible:ring-offset-2 focus-visible:ring-offset-superficie active:scale-[0.98] disabled:opacity-50"
            >
              {enviando ? "Criando…" : "Criar vaga"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
