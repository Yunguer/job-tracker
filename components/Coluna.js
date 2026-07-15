import VagaCard from "components/VagaCard.js";

// Coluna do board: título da etapa, contador e a pilha de cards.
export default function Coluna({ titulo, vagas, onMover }) {
  return (
    <section className="flex w-64 shrink-0 flex-col rounded-xl bg-slate-100 p-3">
      <h2 className="flex items-baseline justify-between px-1 text-sm font-semibold text-slate-700">
        {titulo}
        <span className="text-xs font-normal text-slate-400">
          {vagas.length}
        </span>
      </h2>
      <div className="mt-3 flex flex-col gap-2">
        {vagas.length === 0 ? (
          <p className="px-1 py-2 text-xs text-slate-400">Nenhuma vaga</p>
        ) : (
          vagas.map((vaga) => (
            <VagaCard key={vaga.id} vaga={vaga} onMover={onMover} />
          ))
        )}
      </div>
    </section>
  );
}
