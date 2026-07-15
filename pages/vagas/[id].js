import Head from "next/head";
import Cabecalho from "components/Cabecalho.js";
import VagaEdicaoForm from "components/VagaEdicaoForm.js";
import { redirecionaSeAnonimo } from "lib/autenticacao-ssr.js";
import vaga from "models/vaga.js";
import { NotFoundError } from "infra/errors.js";

// Detalhe da vaga. Os imports de model/erros são usados só no
// getServerSideProps — o Next os elimina do bundle do navegador.
export async function getServerSideProps(context) {
  const resultado = await redirecionaSeAnonimo(context);
  if (resultado.redirect) return resultado;

  try {
    const vagaEncontrada = await vaga.findOneByIdAndUserId(
      context.params.id,
      resultado.props.usuario.id,
    );

    return {
      props: {
        ...resultado.props,
        // Datas do driver viram strings serializáveis.
        vagaInicial: JSON.parse(JSON.stringify(vagaEncontrada)),
      },
    };
  } catch (error) {
    // Alheia, inexistente ou id malformado: o 404 idêntico do model vira
    // a página 404 do Next (sem vazar existência).
    if (error instanceof NotFoundError) return { notFound: true };
    throw error;
  }
}

export default function DetalheVaga({ usuario, vagaInicial }) {
  return (
    <>
      <Head>
        <title>{`${vagaInicial.cargo} · Job Tracker`}</title>
      </Head>
      <div className="flex min-h-screen flex-col">
        <Cabecalho usuario={usuario} />
        <main className="mx-auto w-full max-w-2xl px-6 pb-10">
          <h2 className="text-2xl font-bold">{vagaInicial.cargo}</h2>
          <p className="mt-1 text-sm text-slate-600">{vagaInicial.empresa}</p>
          <div className="mt-8">
            <VagaEdicaoForm vagaInicial={vagaInicial} />
          </div>
        </main>
      </div>
    </>
  );
}
