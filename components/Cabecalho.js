import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import fetcher from "lib/fetcher.js";
import useTema from "lib/useTema.js";
import useEscapeKey from "lib/useEscapeKey.js";
import ModalExcluirConta from "components/ModalExcluirConta.js";
import { IconeLua, IconeSol } from "components/IconesTema.js";

// Cabeçalho das páginas logadas: marca (link p/ o board), ação primária
// opcional (nova vaga, só no board), tema, menu da conta e sair.
export default function Cabecalho({ usuario, onNovaVaga }) {
  const { temaEscuro, alternarTema } = useTema();
  const [menuAberto, setMenuAberto] = useState(false);
  const [modalExcluir, setModalExcluir] = useState(false);
  const containerRef = useRef(null);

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

  async function sair() {
    try {
      await fetcher("/api/v1/sessions", { method: "DELETE" });
    } catch {
      // Sessão já inválida no servidor; segue para o login do mesmo jeito.
    }
    window.location.href = "/login";
  }

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-borda bg-fundo/80 backdrop-blur">
        <div className="flex h-14 items-center justify-between px-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-[1.0625rem] font-bold tracking-[-0.02em] text-principal"
          >
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-[3px] bg-acento"
            />
            Job Tracker
          </Link>
          <div className="flex items-center gap-3">
            {onNovaVaga ? (
              <button
                type="button"
                onClick={onNovaVaga}
                className="rounded-lg bg-acento px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento focus-visible:ring-offset-2 focus-visible:ring-offset-fundo active:scale-[0.98]"
              >
                + Nova vaga
              </button>
            ) : null}
            <span aria-hidden="true" className="h-5 w-px bg-borda" />
            <div ref={containerRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuAberto((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={menuAberto}
                aria-label="Abrir menu da conta"
                className="flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-sm text-suave underline decoration-borda decoration-dotted underline-offset-4 transition-colors hover:bg-superficie-2 hover:text-principal hover:decoration-suave focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento"
              >
                {usuario.username}
                <IconeSeta aberta={menuAberto} />
              </button>
              {menuAberto ? (
                <div
                  role="menu"
                  className="absolute right-0 z-10 mt-3 w-56 overflow-hidden rounded-lg border border-borda bg-superficie py-1 shadow-lg"
                >
                  <Link
                    href="/perfil"
                    role="menuitem"
                    onClick={() => setMenuAberto(false)}
                    className="block w-full px-4 py-2 text-left text-sm text-principal transition-colors hover:bg-superficie-2 focus-visible:bg-superficie-2 focus-visible:outline-none"
                  >
                    Meu perfil
                  </Link>
                  <span
                    aria-hidden="true"
                    className="my-1 block h-px bg-borda"
                  />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuAberto(false);
                      setModalExcluir(true);
                    }}
                    className="block w-full px-4 py-2 text-left text-sm text-perigo transition-colors hover:bg-superficie-2 focus-visible:bg-superficie-2 focus-visible:outline-none"
                  >
                    Excluir minha conta
                  </button>
                </div>
              ) : null}
            </div>
            <button
              type="button"
              onClick={alternarTema}
              aria-label="Alternar tema"
              className="flex h-8 w-8 items-center justify-center rounded-md text-suave transition-colors hover:bg-superficie-2 hover:text-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento"
            >
              {temaEscuro ? <IconeSol /> : <IconeLua />}
            </button>
            <button
              type="button"
              onClick={sair}
              className="rounded-md text-sm text-suave transition-colors hover:text-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento"
            >
              Sair
            </button>
          </div>
        </div>
      </header>
      {modalExcluir ? (
        <ModalExcluirConta
          username={usuario.username}
          aoFechar={() => setModalExcluir(false)}
        />
      ) : null}
    </>
  );
}

// Seta do menu da conta: aponta para baixo (fechado) e gira ao abrir —
// junto do sublinhado, é o que denuncia que o nome é clicável.
function IconeSeta({ aberta }) {
  return (
    <svg
      aria-hidden="true"
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-transform duration-150 ${
        aberta ? "rotate-180" : ""
      }`}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
