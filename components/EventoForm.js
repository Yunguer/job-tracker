import { useState } from "react";
import fetcher from "lib/fetcher.js";
import { Campo } from "components/FormularioAuth.js";

// Novo evento manual na linha do tempo: título obrigatório, nota e data
// opcionais (sem data = hoje, decidido no servidor). aoCriar é aguardado
// após o POST dar certo — o chamador revalida a lista.
export default function EventoForm({ vagaId, aoCriar }) {
  const [titulo, setTitulo] = useState("");
  const [nota, setNota] = useState("");
  const [dataEvento, setDataEvento] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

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
    // Criado: falha na revalidação não pode virar erro do form.
    await aoCriar().catch(() => {});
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
        <label htmlFor="nota" className="text-sm font-medium text-slate-600">
          Nota (opcional)
        </label>
        <textarea
          id="nota"
          value={nota}
          onChange={(e) => setNota(e.target.value)}
          rows={3}
          className="rounded-lg border border-slate-300 bg-white p-3 outline-none transition-colors focus:border-blue-600"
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
      {erro ? <p className="text-sm text-red-600">{erro}</p> : null}
      <button
        type="submit"
        disabled={enviando}
        className="self-end rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
      >
        {enviando ? "Adicionando…" : "Adicionar evento"}
      </button>
    </form>
  );
}
