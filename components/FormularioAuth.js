import Head from "next/head";
import PreviaDoProduto from "components/PreviaDoProduto.js";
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
          {/* A prévia é decorativa (a promessa do produto, com dados
              fictícios) — some da árvore de acessibilidade. */}
          <div aria-hidden="true" className="mt-10 opacity-80">
            <PreviaDoProduto />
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

              <div className="mt-6 flex items-center gap-3">
                <span aria-hidden="true" className="h-px flex-1 bg-borda" />
                <span className="text-xs text-suave">ou</span>
                <span aria-hidden="true" className="h-px flex-1 bg-borda" />
              </div>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/api/v1/oauth/google"
                className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-borda bg-superficie px-5 py-3 text-sm font-medium text-principal transition-colors hover:bg-superficie-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento"
              >
                <IconeGoogle />
                Entrar com Google
              </a>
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

// "G" do Google em SVG inline (cores oficiais, sem biblioteca).
function IconeGoogle() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.4 17.7 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.4 5.8c4.4-4.1 7.2-10.1 7.2-17.5z"
      />
      <path
        fill="#FBBC05"
        d="M10.5 28.6c-.5-1.5-.8-3-.8-4.6s.3-3.1.8-4.6l-7.9-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.2z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.3 0 11.6-2.1 15.4-5.7l-7.4-5.8c-2 1.4-4.7 2.2-8 2.2-6.3 0-11.6-3.9-13.5-9.3l-7.9 6.2C6.5 42.6 14.6 48 24 48z"
      />
    </svg>
  );
}
