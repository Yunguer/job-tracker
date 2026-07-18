// Move a vaga de etapa numa lista NOVA (função pura — alimenta o update
// otimista do board). Id desconhecido devolve uma cópia igual.
export default function moverVagaNaLista(vagas, vagaId, novaEtapa) {
  return vagas.map((umaVaga) =>
    umaVaga.id === vagaId ? { ...umaVaga, etapa: novaEtapa } : umaVaga,
  );
}
