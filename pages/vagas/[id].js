import Head from "next/head";
import useSWR from "swr";
import Cabecalho from "components/Cabecalho.js";
import VagaEdicaoForm from "components/VagaEdicaoForm.js";
import Timeline from "components/Timeline.js";
import EventoForm from "components/EventoForm.js";
import { redirecionaSeAnonimo } from "lib/autenticacao-ssr.js";
import fetcher from "lib/fetcher.js";
import vaga from "models/vaga.js";
import evento from "models/evento.js";
import { NotFoundError } from "infra/errors.js";

// Detalhe da vaga. Os imports de models/erros são usados só no
// getServerSideProps — o Next os elimina do bundle do navegador.
export async function getServerSideProps(context) {
  const resultado = await redirecionaSeAnonimo(context);
  if (resultado.redirect) return resultado;

  try {
    const vagaEncontrada = await vaga.findOneByIdAndUserId(
      context.params.id,
      resultado.props.usuario.id,
    );
    const eventosEncontrados = await evento.findAllByVagaIdAndUserId(
      vagaEncontrada.id,
      resultado.props.usuario.id,
    );

    return {
      props: {
        ...resultado.props,
        // Datas do driver viram strings serializáveis.
        vagaInicial: JSON.parse(JSON.stringify(vagaEncontrada)),
        eventosIniciais: JSON.parse(JSON.stringify(eventosEncontrados)),
      },
    };
  } catch (error) {
    // Alheia, inexistente ou id malformado: o 404 idêntico do model vira
    // a página 404 do Next (sem vazar existência).
    if (error instanceof NotFoundError) return { notFound: true };
    throw error;
  }
}

export default function DetalheVaga({ usuario, vagaInicial, eventosIniciais }) {
  // A timeline chega pronta do servidor e revalida após cada mutação —
  // inclusive o PATCH da vaga, que pode gerar evento automático de etapa.
  const { data: eventos, mutate: mutateEventos } = useSWR(
    `/api/v1/vagas/${vagaInicial.id}/eventos`,
    fetcher,
    { fallbackData: eventosIniciais },
  );

  return (
    <>
      <Head>
        <title>{`${vagaInicial.cargo} · Job Tracker`}</title>
      </Head>
      <div className="flex min-h-screen flex-col">
        <Cabecalho usuario={usuario} />
        <main className="mx-auto w-full max-w-5xl px-6 pb-10">
          <h2 className="text-2xl font-bold">{vagaInicial.cargo}</h2>
          <p className="mt-1 text-sm text-slate-600">{vagaInicial.empresa}</p>
          <div className="mt-8 grid items-start gap-10 lg:grid-cols-[3fr,2fr]">
            <section>
              <VagaEdicaoForm
                vagaInicial={vagaInicial}
                aoSalvar={mutateEventos}
              />
            </section>
            <section>
              <h3 className="text-lg font-bold">Linha do tempo</h3>
              <div className="mt-4">
                <Timeline eventos={eventos} />
              </div>
              <h3 className="mt-10 text-lg font-bold">Novo evento</h3>
              <div className="mt-4">
                <EventoForm vagaId={vagaInicial.id} aoCriar={mutateEventos} />
              </div>
            </section>
          </div>
        </main>
      </div>
    </>
  );
}
