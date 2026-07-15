// Card da vaga no board: cargo, empresa e badge de dias desde a aplicação.
// Task 3 adiciona o menu de mover etapa (por isso o onMover já chega aqui).
export default function VagaCard({ vaga }) {
  const badge = badgeAplicacao(vaga.data_aplicacao);

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <p className="text-sm font-medium text-slate-900">{vaga.cargo}</p>
      <p className="mt-0.5 text-sm text-slate-600">{vaga.empresa}</p>
      {badge ? (
        <span className="mt-2 inline-block rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700">
          {badge}
        </span>
      ) : null}
    </article>
  );
}

// "Aplicada hoje" / "Aplicada há N dia(s)". A data chega como "YYYY-MM-DD"
// e é interpretada no fuso local (new Date(ano, mes, dia)) para casar com o
// formatDataAplicacao do model; data futura não ganha badge.
function badgeAplicacao(dataAplicacao) {
  if (!dataAplicacao) return null;

  const [ano, mes, dia] = dataAplicacao.split("-").map(Number);
  const aplicada = new Date(ano, mes - 1, dia);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const dias = Math.round((hoje - aplicada) / 86400000);
  if (dias < 0) return null;
  if (dias === 0) return "Aplicada hoje";
  if (dias === 1) return "Aplicada há 1 dia";
  return `Aplicada há ${dias} dias`;
}
