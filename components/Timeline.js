// Linha do tempo da vaga: eventos manuais em destaque (card com nota),
// automáticos discretos (uma linha, gerados pelo servidor ao mudar etapa).
export default function Timeline({ eventos }) {
  if (eventos.length === 0) {
    return <p className="text-sm text-suave">Nenhum evento ainda.</p>;
  }

  return (
    <ol className="flex flex-col gap-3">
      {eventos.map((evento) =>
        evento.automatico ? (
          <li
            key={evento.id}
            className="dado flex items-baseline gap-2 px-1 text-xs text-suave"
          >
            <span className="shrink-0">{formataData(evento.data_evento)}</span>
            <span>{evento.titulo}</span>
          </li>
        ) : (
          <li
            key={evento.id}
            className="rounded-lg border border-borda bg-superficie p-3 shadow-sm"
          >
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-medium text-principal">
                {evento.titulo}
              </p>
              <span className="dado shrink-0 text-xs text-suave">
                {formataData(evento.data_evento)}
              </span>
            </div>
            {evento.nota ? (
              <p className="mt-1 whitespace-pre-line text-sm text-suave">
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
