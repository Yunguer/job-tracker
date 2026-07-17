import Head from "next/head";
import Trilho from "components/Trilho.js";
import useTema from "lib/useTema.js";
import { IconeLua, IconeSol } from "components/IconesTema.js";

// Casca compartilhada das páginas de auth: painel com o trilho esmaecido
// (desktop), card do formulário, toggle de tema flutuante e rodapé com o
// link irmão.
export function FormularioAuth({
  titulo,
  subtitulo,
  onSubmit,
  erro,
  textoBotao,
  enviando,
  rodape,
  children,
}) {
  const { temaEscuro, alternarTema } = useTema();

  return (
    <>
      <Head>
        <title>{`${titulo} · Job Tracker`}</title>
      </Head>
      <div className="relative flex min-h-screen">
        <button
          type="button"
          onClick={alternarTema}
          aria-label="Alternar tema"
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-md text-suave transition-colors hover:bg-superficie-2 hover:text-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento"
        >
          {temaEscuro ? <IconeSol /> : <IconeLua />}
        </button>
        <aside className="hidden w-1/2 flex-col justify-center bg-superficie-2 px-12 lg:flex">
          <p className="flex items-center gap-2 text-[1.0625rem] font-bold tracking-[-0.02em]">
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-[3px] bg-acento"
            />
            Job Tracker
          </p>
          {/* O trilho aqui é decorativo (a promessa do produto) — some da
              árvore de acessibilidade. */}
          <div aria-hidden="true" className="mt-10 max-w-md opacity-60">
            <Trilho etapa="oferta" />
          </div>
          <p className="mt-8 max-w-md text-sm text-suave">
            Cada candidatura no seu trilho: da primeira pesquisa à oferta, com a
            história completa no meio.
          </p>
        </aside>
        <main className="flex flex-1 flex-col justify-center px-6 py-10">
          <div className="mx-auto w-full max-w-sm">
            <p className="flex items-center justify-center gap-2 text-[1.0625rem] font-bold tracking-[-0.02em] lg:hidden">
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-[3px] bg-acento"
              />
              Job Tracker
            </p>
            <div className="mt-6 rounded-2xl border border-borda bg-superficie p-8 shadow-sm lg:mt-0">
              <h1 className="text-2xl font-bold tracking-[-0.021em]">
                {titulo}
              </h1>
              <p className="mt-2 text-sm text-suave">{subtitulo}</p>

              <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
                {children}
                {erro ? <p className="text-sm text-perigo">{erro}</p> : null}
                <button
                  type="submit"
                  disabled={enviando}
                  className="mt-2 rounded-lg bg-acento px-5 py-3 text-sm font-medium text-white transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento focus-visible:ring-offset-2 focus-visible:ring-offset-superficie active:scale-[0.98] disabled:opacity-50"
                >
                  {textoBotao}
                </button>
              </form>
            </div>

            <p className="mt-6 text-center text-sm text-suave">{rodape}</p>
          </div>
        </main>
      </div>
    </>
  );
}

export function Campo({
  id,
  rotulo,
  type,
  value,
  onChange,
  autoComplete,
  required = true,
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-suave">
        {rotulo}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        required={required}
        className="rounded-lg border border-borda bg-superficie p-3 outline-none transition-colors focus:border-acento"
      />
    </div>
  );
}
