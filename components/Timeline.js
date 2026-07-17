import { useState } from "react";
import { ETAPAS_LEGIVEIS } from "lib/etapas.js";
import fetcher from "lib/fetcher.js";
import EventoEdicaoForm from "components/EventoEdicaoForm.js";
import ModalConfirmacao from "components/ModalConfirmacao.js";

// Linha do tempo da vaga: régua vertical onde eventos manuais são nós
// preenchidos com card (editáveis e excluíveis) e automáticos são nós
// vazados na cor da etapa de destino, sem card e imutáveis (são o
// histórico do sistema — a mesma história que o Trilho conta no espaço).
// aoMudar (opcional) é a revalidação; sem ela não há botões de ação.
export default function Timeline({ eventos, aoMudar }) {
  const [eventoEmEdicaoId, setEventoEmEdicaoId] = useState(null);
  const [eventoParaExcluir, setEventoParaExcluir] = useState(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroAcao, setErroAcao] = useState("");

  async function excluirEvento() {
    setErroAcao("");
    setExcluindo(true);

    try {
      await fetcher(
        `/api/v1/vagas/${eventoParaExcluir.vaga_id}/eventos/${eventoParaExcluir.id}`,
        { method: "DELETE" },
      );
    } catch (e) {
      setExcluindo(false);
      setEventoParaExcluir(null);
      setErroAcao(e.body?.message || "Não foi possível excluir o evento.");
      return;
    }

    setExcluindo(false);
    setEventoParaExcluir(null);
    // Excluído: falha na revalidação não pode virar erro da ação.
    await aoMudar().catch(() => {});
  }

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
    <>
      {erroAcao ? <p className="mb-3 text-sm text-perigo">{erroAcao}</p> : null}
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
            <li key={evento.id} className="group relative">
              <span
                aria-hidden="true"
                className="absolute -left-[26px] top-2 h-2.5 w-2.5 rounded-full bg-acento"
              />
              {eventoEmEdicaoId === evento.id ? (
                <EventoEdicaoForm
                  evento={evento}
                  aoSalvar={aoMudar}
                  aoCancelar={() => setEventoEmEdicaoId(null)}
                />
              ) : (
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
                  {aoMudar ? (
                    <div className="mt-2 flex justify-end gap-3 lg:opacity-0 lg:transition-opacity lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => {
                          setErroAcao("");
                          setEventoEmEdicaoId(evento.id);
                        }}
                        aria-label={`Editar evento: ${evento.titulo}`}
                        className="text-xs text-suave transition-colors hover:text-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setErroAcao("");
                          setEventoParaExcluir(evento);
                        }}
                        aria-label={`Excluir evento: ${evento.titulo}`}
                        className="text-xs text-suave transition-colors hover:text-perigo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-perigo"
                      >
                        Excluir
                      </button>
                    </div>
                  ) : null}
                </div>
              )}
            </li>
          ),
        )}
      </ol>
      {eventoParaExcluir ? (
        <ModalConfirmacao
          titulo="Excluir evento"
          mensagem={`Isso apaga o evento "${eventoParaExcluir.titulo}", sem volta.`}
          textoConfirmar="Excluir definitivamente"
          confirmando={excluindo}
          aoConfirmar={excluirEvento}
          aoFechar={() => setEventoParaExcluir(null)}
        />
      ) : null}
    </>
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
