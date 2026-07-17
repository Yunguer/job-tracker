import { useState } from "react";
import fetcher from "lib/fetcher.js";
import { Campo } from "components/FormularioAuth.js";

// Edição in-place de um evento manual: o card da timeline vira este form.
// aoSalvar é a revalidação (aguardada com .catch após o PATCH dar certo);
// aoCancelar fecha o form — também chamado no sucesso.
export default function EventoEdicaoForm({ evento, aoSalvar, aoCancelar }) {
  const [titulo, setTitulo] = useState(evento.titulo);
  const [nota, setNota] = useState(evento.nota ?? "");
  const [dataEvento, setDataEvento] = useState(evento.data_evento);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setErro("");
    setEnviando(true);

    try {
      await fetcher(`/api/v1/vagas/${evento.vaga_id}/eventos/${evento.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo,
          nota: nota || null,
          data_evento: dataEvento,
        }),
      });
    } catch (e) {
      setErro(e.body?.message || "Não foi possível salvar o evento.");
      setEnviando(false);
      return;
    }

    // Salvo: falha na revalidação não pode virar erro do form.
    await aoSalvar().catch(() => {});
    aoCancelar();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-4 rounded-lg border border-borda bg-superficie p-3"
    >
      <Campo
        id={`titulo-${evento.id}`}
        rotulo="Título"
        type="text"
        value={titulo}
        onChange={setTitulo}
      />
      <div className="flex flex-col gap-1">
        <label
          htmlFor={`nota-${evento.id}`}
          className="text-sm font-medium text-suave"
        >
          Nota (opcional)
        </label>
        <textarea
          id={`nota-${evento.id}`}
          value={nota}
          onChange={(e) => setNota(e.target.value)}
          rows={3}
          className="rounded-lg border border-borda bg-superficie p-3 outline-none transition-colors focus:border-acento"
        />
      </div>
      <Campo
        id={`data_evento-${evento.id}`}
        rotulo="Data"
        type="date"
        value={dataEvento}
        onChange={setDataEvento}
      />
      {erro ? <p className="text-sm text-perigo">{erro}</p> : null}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={aoCancelar}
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
          {enviando ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </form>
  );
}
