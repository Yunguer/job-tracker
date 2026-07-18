import { useRef, useState } from "react";
import VagaCard from "components/VagaCard.js";

// Coluna do board: ponto na cor da etapa, título, contagem tabular e a
// pilha de cards. A cor vem da CSS var --etapa-<nome> (nome dinâmico não
// vira classe Tailwind — por isso style inline). Também é alvo de drop:
// soltar um card aqui move a vaga para esta etapa.
export default function Coluna({ etapa, titulo, vagas, onMover }) {
  // Contador de dragenter/leave: os eventos disparam também nos filhos, e
  // um booleano simples piscaria o realce ao passar sobre os cards.
  const contadorDrag = useRef(0);
  const [soltandoAqui, setSoltandoAqui] = useState(false);

  function aoEntrarDrag() {
    contadorDrag.current += 1;
    setSoltandoAqui(true);
  }

  function aoSairDrag() {
    contadorDrag.current -= 1;
    if (contadorDrag.current <= 0) {
      contadorDrag.current = 0;
      setSoltandoAqui(false);
    }
  }

  function aoSoltar(evento) {
    evento.preventDefault();
    contadorDrag.current = 0;
    setSoltandoAqui(false);
    const vagaId = evento.dataTransfer.getData("text/plain");
    if (vagaId) onMover(vagaId, etapa);
  }

  return (
    <section
      onDragOver={(evento) => {
        evento.preventDefault();
        evento.dataTransfer.dropEffect = "move";
      }}
      onDragEnter={aoEntrarDrag}
      onDragLeave={aoSairDrag}
      onDrop={aoSoltar}
      className={`flex min-w-0 flex-col rounded-xl bg-superficie-2 p-3 ${
        soltandoAqui ? "ring-2 ring-acento" : ""
      }`}
    >
      <h2 className="flex items-center gap-2 px-1 text-sm font-semibold text-principal">
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: `var(--etapa-${etapa})` }}
        />
        <span className="truncate">{titulo}</span>
        <span className="dado ml-auto text-xs font-normal text-suave">
          {vagas.length}
        </span>
      </h2>
      <div className="mt-3 flex flex-col gap-2">
        {vagas.length === 0 ? (
          <p className="rounded-lg border border-dashed border-borda px-3 py-4 text-center text-xs text-suave">
            {`Nada em ${titulo} ainda.`}
          </p>
        ) : (
          vagas.map((vaga) => (
            <VagaCard key={vaga.id} vaga={vaga} onMover={onMover} />
          ))
        )}
      </div>
    </section>
  );
}
