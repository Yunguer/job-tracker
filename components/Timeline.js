// Linha do tempo da vaga: eventos manuais em destaque (card com nota),
// automáticos discretos (uma linha, gerados pelo servidor ao mudar etapa).
export default function Timeline({ eventos }) {
  if (eventos.length === 0) {
    return <p className="text-sm text-slate-400">Nenhum evento ainda.</p>;
  }

  return (
    <ol className="flex flex-col gap-3">
      {eventos.map((evento) =>
        evento.automatico ? (
          <li
            key={evento.id}
            className="flex items-baseline gap-2 px-1 text-xs text-slate-400"
          >
            <span className="shrink-0">{formataData(evento.data_evento)}</span>
            <span>{evento.titulo}</span>
          </li>
        ) : (
          <li
            key={evento.id}
            className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"
          >
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-medium text-slate-900">
                {evento.titulo}
              </p>
              <span className="shrink-0 text-xs text-slate-400">
                {formataData(evento.data_evento)}
              </span>
            </div>
            {evento.nota ? (
              <p className="mt-1 whitespace-pre-line text-sm text-slate-600">
                {evento.nota}
              </p>
            ) : null}
          </li>
        ),
      )}
    </ol>
  );
}

// "YYYY-MM-DD" (fuso local, contrato da API) → "DD/MM/YYYY".
function formataData(dataISO) {
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}
