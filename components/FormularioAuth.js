import Head from "next/head";

// Casca compartilhada das páginas de auth: título, subtítulo, form,
// mensagem de erro da API, botão de submit e rodapé com o link irmão.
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
  return (
    <>
      <Head>
        <title>{`${titulo} · Job Tracker`}</title>
      </Head>
      <div className="mx-auto flex min-h-screen max-w-sm flex-col px-6">
        <main className="flex flex-1 flex-col justify-center pb-16">
          <h1 className="text-3xl font-bold">{titulo}</h1>
          <p className="mt-2 text-sm text-slate-600">{subtitulo}</p>

          <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
            {children}
            {erro ? <p className="text-sm text-red-600">{erro}</p> : null}
            <button
              type="submit"
              disabled={enviando}
              className="mt-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {textoBotao}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">{rodape}</p>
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
      <label htmlFor={id} className="text-sm font-medium text-slate-600">
        {rotulo}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        required={required}
        className="rounded-lg border border-slate-300 bg-white p-3 outline-none transition-colors focus:border-blue-600"
      />
    </div>
  );
}
