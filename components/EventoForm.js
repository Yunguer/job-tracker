import { useState } from "react";
import fetcher from "lib/fetcher.js";
import { Campo } from "components/FormularioAuth.js";

// Novo evento manual: nasce colapsado ("+ Adicionar evento") para manter a
// timeline como protagonista; expande in-place. Título obrigatório, nota e
// data opcionais (sem data = hoje, decidido no servidor). aoCriar é
// aguardado após o POST dar certo — o chamador revalida a lista.
export default function EventoForm({ vagaId, aoCriar }) {
  const [aberto, setAberto] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [nota, setNota] = useState("");
  const [dataEvento, setDataEvento] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  function fechar() {
    setAberto(false);
    setErro("");
  }

  async function onSubmit(event) {
    event.preventDefault();
    setErro("");
    setEnviando(true);

    try {
      await fetcher(`/api/v1/vagas/${vagaId}/eventos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo,
          nota: nota || null,
          data_evento: dataEvento || null,
        }),
      });
    } catch (e) {
      setErro(e.body?.message || "Não foi possível criar o evento.");
      setEnviando(false);
      return;
    }

    setTitulo("");
    setNota("");
    setDataEvento("");
    setEnviando(false);
    setAberto(false);
    // Criado: falha na revalidação não pode virar erro do form.
    await aoCriar().catch(() => {});
  }

  if (!aberto) {
    return (
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="w-full rounded-lg border border-dashed border-borda px-3 py-2.5 text-sm text-suave transition-colors hover:border-suave hover:text-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento"
      >
        + Adicionar evento
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Campo
        id="titulo"
        rotulo="Título"
        type="text"
        value={titulo}
        onChange={setTitulo}
      />
      <div className="flex flex-col gap-1">
        <label htmlFor="nota" className="text-sm font-medium text-suave">
          Nota (opcional)
        </label>
        <textarea
          id="nota"
          value={nota}
          onChange={(e) => setNota(e.target.value)}
          rows={3}
          className="rounded-lg border border-borda bg-superficie p-3 outline-none transition-colors focus:border-acento"
        />
      </div>
      <Campo
        id="data_evento"
        rotulo="Data (opcional, padrão hoje)"
        type="date"
        value={dataEvento}
        onChange={setDataEvento}
        required={false}
      />
      {erro ? <p className="text-sm text-perigo">{erro}</p> : null}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={fechar}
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
          {enviando ? "Adicionando…" : "Adicionar evento"}
        </button>
      </div>
    </form>
  );
}
