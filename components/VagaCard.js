import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ETAPAS, ETAPAS_LEGIVEIS } from "lib/etapas.js";
import useEscapeKey from "lib/useEscapeKey.js";

// Card da vaga no board: cargo, empresa, badge de dias desde a aplicação e
// o menu que move o card de etapa (sem drag-and-drop nesta versão).
export default function VagaCard({ vaga, onMover }) {
  const [menuAberto, setMenuAberto] = useState(false);
  const containerRef = useRef(null);
  const badge = badgeAplicacao(vaga.data_aplicacao);

  useEscapeKey(() => setMenuAberto(false), menuAberto);

  // Fecha o menu ao clicar fora.
  useEffect(() => {
    if (!menuAberto) return;

    function aoClicarFora(evento) {
      if (
        containerRef.current &&
        !containerRef.current.contains(evento.target)
      ) {
        setMenuAberto(false);
      }
    }

    document.addEventListener("mousedown", aoClicarFora);
    return () => {
      document.removeEventListener("mousedown", aoClicarFora);
    };
  }, [menuAberto]);

  return (
    <article className="relative rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/vagas/${vaga.id}`} className="block min-w-0 flex-1">
          <p className="text-sm font-medium text-slate-900 hover:text-blue-700">
            {vaga.cargo}
          </p>
          <p className="mt-0.5 text-sm text-slate-600">{vaga.empresa}</p>
        </Link>
        <div ref={containerRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuAberto((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={menuAberto}
            aria-label={`Mover ${vaga.cargo} de etapa`}
            className="-mr-1 -mt-1 rounded px-1.5 py-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            ⋯
          </button>
          {menuAberto ? (
            <div
              role="menu"
              className="absolute right-0 z-10 mt-1 w-48 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
            >
              {ETAPAS.filter((etapa) => etapa !== vaga.etapa).map((etapa) => (
                <button
                  key={etapa}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuAberto(false);
                    onMover(vaga, etapa);
                  }}
                  className="block w-full px-4 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100"
                >
                  Mover para {ETAPAS_LEGIVEIS[etapa]}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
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
