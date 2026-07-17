import { ETAPAS_LEGIVEIS } from "lib/etapas.js";

// O Trilho: o percurso da vaga pelas etapas como uma linha de metrô.
// Quatro estações; "encerrado" NÃO é a quinta — uma vaga pode fechar a
// partir de qualquer etapa, então ele é um ramal à direita: quando a vaga
// encerra, o trilho principal dessatura e só o terminal acende.
const ESTACOES = ["interessado", "aplicado", "em_processo", "oferta"];

export default function Trilho({ etapa }) {
  const encerrada = etapa === "encerrado";
  const indiceAtual = encerrada ? -1 : ESTACOES.indexOf(etapa);
  const progresso =
    indiceAtual > 0 ? (indiceAtual / (ESTACOES.length - 1)) * 100 : 0;

  return (
    <div
      role="img"
      aria-label={`Etapa atual: ${ETAPAS_LEGIVEIS[etapa]}`}
      className="flex items-start gap-3"
    >
      <div
        className={`relative min-w-0 flex-1 ${
          encerrada ? "opacity-50 grayscale" : ""
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute left-1.5 right-1.5 top-[5px] h-0.5 rounded-full bg-borda"
        />
        {progresso > 0 ? (
          <div
            aria-hidden="true"
            className="trilho-preenchimento absolute left-1.5 top-[5px] h-0.5 rounded-full"
            style={{
              width: `${progresso}%`,
              background:
                "linear-gradient(90deg, var(--etapa-interessado), var(--etapa-aplicado), var(--etapa-em_processo), var(--etapa-oferta))",
            }}
          />
        ) : null}
        <ol className="relative flex justify-between">
          {ESTACOES.map((estacao, indice) => {
            const passada = indice < indiceAtual;
            const atual = indice === indiceAtual;
            return (
              <li
                key={estacao}
                className="flex min-w-0 flex-col items-center gap-2"
              >
                <span
                  className={`h-3 w-3 shrink-0 rounded-full border-2 ${
                    atual ? "trilho-pulso" : ""
                  }`}
                  style={
                    passada || atual
                      ? {
                          borderColor: `var(--etapa-${estacao})`,
                          backgroundColor: passada
                            ? `var(--etapa-${estacao})`
                            : "rgb(var(--superficie))",
                          "--pulso": `var(--etapa-${estacao})`,
                        }
                      : {
                          borderColor: "rgb(var(--borda))",
                          backgroundColor: "rgb(var(--superficie))",
                        }
                  }
                />
                <span className="max-w-full truncate text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-suave">
                  {ETAPAS_LEGIVEIS[estacao]}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <span
        aria-hidden="true"
        className="mt-[5px] h-0.5 w-5 shrink-0 origin-left rotate-[28deg] rounded-full"
        style={{
          backgroundColor: encerrada
            ? "var(--etapa-encerrado)"
            : "rgb(var(--borda))",
        }}
      />
      <div className="flex shrink-0 flex-col items-center gap-2">
        <span
          aria-hidden="true"
          className="h-3 w-3 rotate-45 rounded-[2px]"
          style={{
            backgroundColor: encerrada
              ? "var(--etapa-encerrado)"
              : "rgb(var(--borda))",
          }}
        />
        <span
          className={`text-[0.6875rem] font-semibold uppercase tracking-[0.08em] ${
            encerrada ? "text-principal" : "text-suave"
          }`}
        >
          Encerrado
        </span>
      </div>
    </div>
  );
}
