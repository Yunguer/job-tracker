import useEscapeKey from "lib/useEscapeKey.js";

// Diálogo de confirmação para ações destrutivas: Esc e clique no fundo
// cancelam; o botão de confirmar é vermelho e trava enquanto executa.
export default function ModalConfirmacao({
  titulo,
  mensagem,
  textoConfirmar,
  confirmando,
  aoConfirmar,
  aoFechar,
}) {
  useEscapeKey(aoFechar);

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
        aria-labelledby="titulo-confirmacao"
        className="w-full max-w-sm rounded-2xl border border-borda bg-superficie p-6 shadow-xl"
      >
        <h2 id="titulo-confirmacao" className="text-lg font-bold">
          {titulo}
        </h2>
        <p className="mt-2 text-sm text-suave">{mensagem}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={aoFechar}
            disabled={confirmando}
            className="rounded-lg px-4 py-2 text-sm text-suave transition-colors hover:bg-superficie-2 hover:text-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={aoConfirmar}
            disabled={confirmando}
            className="rounded-lg bg-perigo px-5 py-2 text-sm font-medium text-white transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-perigo focus-visible:ring-offset-2 focus-visible:ring-offset-superficie disabled:opacity-50"
          >
            {confirmando ? "Excluindo…" : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
