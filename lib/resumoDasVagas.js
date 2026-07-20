import { ETAPAS } from "lib/etapas.js";
import { diasDesdeAplicacao } from "lib/tempoDeAplicacao.js";

// Panorama da busca a partir da lista de vagas. Puro: recebe a lista,
// devolve números. É chamado SÓ no getServerSideProps do perfil — o
// resultado viaja como prop, então o cliente não repete a conta de datas
// (é o que evita o mismatch de hidratação perto da meia-noite).
export default function resumoDasVagas(vagas) {
  const porEtapa = Object.fromEntries(ETAPAS.map((etapa) => [etapa, 0]));

  let aplicadas = 0;
  let esperaMaisLonga = null;

  for (const vaga of vagas) {
    if (porEtapa[vaga.etapa] !== undefined) porEtapa[vaga.etapa] += 1;
    if (!vaga.data_aplicacao) continue;

    aplicadas += 1;

    // Só quem ainda está viva conta como espera: uma vaga encerrada não
    // está esperando resposta nenhuma.
    if (vaga.etapa === "encerrado") continue;

    const dias = diasDesdeAplicacao(vaga.data_aplicacao);
    if (dias === null) continue;

    if (!esperaMaisLonga || dias > esperaMaisLonga.dias) {
      esperaMaisLonga = {
        cargo: vaga.cargo,
        empresa: vaga.empresa,
        dias,
      };
    }
  }

  return {
    total: vagas.length,
    porEtapa,
    ativas: vagas.length - porEtapa.encerrado,
    aplicadas,
    esperaMaisLonga,
  };
}

// "YYYY-MM-DD" no fuso local (mesma conta do badge do card). Data no
// futuro devolve null: ninguém espera resposta de algo que ainda não
// aconteceu.
