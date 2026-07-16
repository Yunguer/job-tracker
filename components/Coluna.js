import VagaCard from "components/VagaCard.js";

// Coluna do board: ponto na cor da etapa, título, contagem tabular e a
// pilha de cards. A cor vem da CSS var --etapa-<nome> (nome dinâmico não
// vira classe Tailwind — por isso style inline).
export default function Coluna({ etapa, titulo, vagas, onMover }) {
  return (
    <section className="flex min-w-0 flex-col rounded-xl bg-superficie-2 p-3">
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
