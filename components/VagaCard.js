import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ETAPAS, ETAPAS_LEGIVEIS } from "lib/etapas.js";
import useEscapeKey from "lib/useEscapeKey.js";
import { diasDesdeAplicacao, frasePorDias } from "lib/tempoDeAplicacao.js";

// Card da vaga no board: lombada na cor da etapa (borda esquerda), cargo,
// empresa, badge de dias e o menu que move o card de etapa. O Link e o
// menu são IRMÃOS — interativos nunca aninhados.
export default function VagaCard({ vaga, onMover }) {
  const [menuAberto, setMenuAberto] = useState(false);
  const [arrastando, setArrastando] = useState(false);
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
    <article
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", vaga.id);
        e.dataTransfer.effectAllowed = "move";
        setArrastando(true);
      }}
      onDragEnd={() => setArrastando(false)}
      className={`relative cursor-grab rounded-lg border border-borda border-l-[3px] bg-superficie p-3 shadow-sm transition duration-150 hover:-translate-y-px hover:shadow-md active:cursor-grabbing ${
        arrastando ? "opacity-50" : ""
      }`}
      style={{ borderLeftColor: `var(--etapa-${vaga.etapa})` }}
    >
      <div className="flex items-start justify-between gap-2">
        <Link href={`/vagas/${vaga.id}`} className="block min-w-0 flex-1">
          <p className="text-[0.9375rem] font-semibold text-principal transition-colors hover:text-acento">
            {vaga.cargo}
          </p>
          <p className="mt-0.5 text-sm text-suave">{vaga.empresa}</p>
        </Link>
        <div ref={containerRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuAberto((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={menuAberto}
            aria-label={`Mover ${vaga.cargo} de etapa`}
            className="-mr-1 -mt-1 rounded px-1.5 py-0.5 text-suave transition-colors hover:bg-superficie-2 hover:text-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento"
          >
            ⋯
          </button>
          {menuAberto ? (
            <div
              role="menu"
              className="absolute right-0 z-10 mt-1 w-48 overflow-hidden rounded-lg border border-borda bg-superficie py-1 shadow-lg"
            >
              {ETAPAS.filter((etapa) => etapa !== vaga.etapa).map((etapa) => (
                <button
                  key={etapa}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuAberto(false);
                    onMover(vaga.id, etapa);
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-principal transition-colors hover:bg-superficie-2 focus-visible:bg-superficie-2 focus-visible:outline-none"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: `var(--etapa-${etapa})` }}
                  />
                  {`Mover para ${ETAPAS_LEGIVEIS[etapa]}`}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      {badge ? (
        <span className="dado mt-2 inline-flex items-center gap-1.5 text-xs text-suave">
          <span
            aria-hidden="true"
            className="h-2.5 w-0.5 rounded-full"
            style={{ backgroundColor: `var(--etapa-${vaga.etapa})` }}
          />
          {badge}
        </span>
      ) : null}
    </article>
  );
}

// "Aplicada hoje" / "Aplicada há N dia(s)". A conta e a frase vêm de
// lib/tempoDeAplicacao.js, o mesmo par que o perfil usa — é o que garante
// que as duas telas digam a mesma coisa. Data futura não ganha badge.
function badgeAplicacao(dataAplicacao) {
  const dias = diasDesdeAplicacao(dataAplicacao);
  if (dias === null) return null;

  return `Aplicada ${frasePorDias(dias)}`;
}
