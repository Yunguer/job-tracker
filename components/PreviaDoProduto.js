import Trilho from "components/Trilho.js";

// Amostra estática do produto para o painel das telas de auth: um mini
// board com a mesma linguagem visual do app (lombada da etapa, cargo,
// empresa, badge) e o trilho embaixo. Empresas fictícias, nada de rede.
const COLUNAS = [
  {
    etapa: "interessado",
    vagas: [{ cargo: "Pessoa Desenvolvedora", empresa: "Estúdio Aurora" }],
  },
  {
    etapa: "aplicado",
    vagas: [
      {
        cargo: "Dev Backend",
        empresa: "Fábrica de Software",
        badge: "Aplicada há 3 dias",
      },
    ],
  },
  {
    etapa: "em_processo",
    vagas: [
      {
        cargo: "Engenharia de Dados",
        empresa: "Coletivo Norte",
        badge: "Aplicada há 12 dias",
      },
    ],
  },
];

const TITULOS = {
  interessado: "Interessado",
  aplicado: "Aplicado",
  em_processo: "Em processo",
};

export default function PreviaDoProduto() {
  return (
    <div className="w-full max-w-xl">
      <div className="grid grid-cols-3 gap-3">
        {COLUNAS.map((coluna) => (
          <div key={coluna.etapa} className="rounded-xl bg-superficie-2 p-2.5">
            <p className="flex items-center gap-1.5 px-1 text-[0.6875rem] font-semibold text-principal">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: `var(--etapa-${coluna.etapa})` }}
              />
              {TITULOS[coluna.etapa]}
            </p>
            <div className="mt-2 flex flex-col gap-2">
              {coluna.vagas.map((vaga) => (
                <div
                  key={vaga.cargo}
                  className="rounded-lg border border-borda border-l-[3px] bg-superficie p-2.5 shadow-sm"
                  style={{ borderLeftColor: `var(--etapa-${coluna.etapa})` }}
                >
                  <p className="text-xs font-semibold text-principal">
                    {vaga.cargo}
                  </p>
                  <p className="mt-0.5 text-xs text-suave">{vaga.empresa}</p>
                  {vaga.badge ? (
                    <p className="dado mt-1.5 text-[0.625rem] text-suave">
                      {vaga.badge}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8">
        <Trilho etapa="oferta" />
      </div>
    </div>
  );
}
