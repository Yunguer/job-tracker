import { ETAPAS_LEGIVEIS } from "lib/etapas.js";

// Linha do tempo da vaga: régua vertical onde eventos manuais são nós
// preenchidos com card (coisas que você escreveu) e automáticos são nós
// vazados na cor da etapa de destino, sem card (chegadas de estação — a
// mesma história que o Trilho conta no espaço, aqui no tempo).
export default function Timeline({ eventos }) {
  if (eventos.length === 0) {
    return (
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-borda bg-superficie"
        />
        <p className="text-sm text-suave">
          A linha do tempo está vazia. Registre uma entrevista, um contato ou um
          retorno.
        </p>
      </div>
    );
  }

  return (
    <ol className="flex flex-col gap-4 border-l border-borda pl-5">
      {eventos.map((evento) =>
        evento.automatico ? (
          <li key={evento.id} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[26px] top-[3px] h-2.5 w-2.5 rounded-full border-2 bg-superficie"
              style={{ borderColor: corDoEventoAutomatico(evento.titulo) }}
            />
            <p className="dado text-xs text-suave">
              {`${formataData(evento.data_evento)} · ${evento.titulo}`}
            </p>
          </li>
        ) : (
          <li key={evento.id} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[26px] top-2 h-2.5 w-2.5 rounded-full bg-acento"
            />
            <div className="rounded-lg border border-borda bg-superficie p-3 shadow-sm">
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
            </div>
          </li>
        ),
      )}
    </ol>
  );
}

// O título do evento automático é gerado pelo servidor como
// "Movido para {Etapa legível}" — daqui sai a cor do nó (estação de
// destino). Título desconhecido cai no neutro.
const ETAPA_POR_TITULO = Object.fromEntries(
  Object.entries(ETAPAS_LEGIVEIS).map(([etapa, legivel]) => [
    `Movido para ${legivel}`,
    etapa,
  ]),
);

function corDoEventoAutomatico(titulo) {
  const etapa = ETAPA_POR_TITULO[titulo];
  return etapa ? `var(--etapa-${etapa})` : "rgb(var(--suave))";
}

// "YYYY-MM-DD" (fuso local, contrato da API) → "DD/MM/YYYY".
function formataData(dataISO) {
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}
