import { ETAPAS_LEGIVEIS } from "lib/etapas.js";

// O Trilho: o percurso da vaga pelas etapas como uma linha de metrô.
// Quatro estações; "encerrado" NÃO é a quinta — uma vaga pode fechar a
// partir de qualquer etapa, então ele é um ramal: tracejado enquanto a
// vaga segue viva, sólido e aceso quando ela encerra.
//
// Geometria: as cinco colunas do grid têm a mesma largura, então os
// centros caem exatamente em 10%, 30%, 50%, 70% e 90%. Trilho,
// preenchimento e ramal se ancoram nesses mesmos números — é isso que faz
// a linha começar e terminar NAS bolinhas, em vez de sobrar nas pontas.
const ESTACOES = ["interessado", "aplicado", "em_processo", "oferta"];
const VAO_ENTRE_PONTAS = 60; // de 10% (1ª estação) a 70% (4ª estação)

export default function Trilho({ etapa }) {
  const encerrada = etapa === "encerrado";
  const indiceAtual = encerrada ? -1 : ESTACOES.indexOf(etapa);
  const progresso =
    indiceAtual > 0
      ? (indiceAtual / (ESTACOES.length - 1)) * VAO_ENTRE_PONTAS
      : 0;

  // O gradiente vai só até a etapa atual: pintar o verde da Oferta num
  // percurso que parou em "Em processo" contaria uma história falsa.
  const coresPercorridas = ESTACOES.slice(0, indiceAtual + 1)
    .map((estacao) => `var(--etapa-${estacao})`)
    .join(", ");

  return (
    <div
      role="img"
      aria-label={`Etapa atual: ${ETAPAS_LEGIVEIS[etapa]}`}
      className="relative mx-auto w-full max-w-3xl"
    >
      <span
        aria-hidden="true"
        className="absolute left-[10%] right-[30%] top-[5px] h-0.5 rounded-full bg-borda"
      />
      {progresso > 0 ? (
        <span
          aria-hidden="true"
          className="trilho-preenchimento absolute left-[10%] top-[5px] h-0.5 rounded-full"
          style={{
            width: `${progresso}%`,
            background: `linear-gradient(90deg, ${coresPercorridas})`,
          }}
        />
      ) : null}
      {/* Ramal do encerramento: tracejado é o desvio possível; sólido é o
          desvio tomado. */}
      <span
        aria-hidden="true"
        className={`absolute left-[70%] right-[10%] top-[5px] border-t-2 ${
          encerrada ? "" : "border-dashed"
        }`}
        style={{
          borderColor: encerrada
            ? "var(--etapa-encerrado)"
            : "rgb(var(--borda))",
        }}
      />
      <ol className="relative grid grid-cols-5">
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
              <span
                className={`text-center text-[0.6875rem] font-semibold uppercase leading-tight tracking-[0.08em] ${
                  atual ? "text-principal" : "text-suave"
                }`}
              >
                {ETAPAS_LEGIVEIS[estacao]}
              </span>
            </li>
          );
        })}
        <li className="flex min-w-0 flex-col items-center gap-2">
          <span
            aria-hidden="true"
            className="h-3 w-3 shrink-0 rotate-45 rounded-[2px] border-2"
            style={{
              borderColor: encerrada
                ? "var(--etapa-encerrado)"
                : "rgb(var(--borda))",
              backgroundColor: encerrada
                ? "var(--etapa-encerrado)"
                : "rgb(var(--superficie))",
            }}
          />
          <span
            className={`text-center text-[0.6875rem] font-semibold uppercase leading-tight tracking-[0.08em] ${
              encerrada ? "text-principal" : "text-suave"
            }`}
          >
            Encerrado
          </span>
        </li>
      </ol>
    </div>
  );
}
