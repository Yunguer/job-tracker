import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/router";
import useSWR from "swr";
import Cabecalho from "components/Cabecalho.js";
import Trilho from "components/Trilho.js";
import VagaEdicaoForm from "components/VagaEdicaoForm.js";
import Timeline from "components/Timeline.js";
import EventoForm from "components/EventoForm.js";
import ModalConfirmacao from "components/ModalConfirmacao.js";
import Metadados from "components/Metadados.js";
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
  // Vaga e timeline chegam prontas do servidor e revalidam após cada
  // mutação: o PATCH pode mudar a etapa (trilho e título) e gerar evento
  // automático — as duas revalidações mantêm Trilho e Timeline gêmeos.
  const { data: vagaAtual, mutate: mutateVaga } = useSWR(
    `/api/v1/vagas/${vagaInicial.id}`,
    fetcher,
    { fallbackData: vagaInicial },
  );
  const { data: eventos, mutate: mutateEventos } = useSWR(
    `/api/v1/vagas/${vagaInicial.id}/eventos`,
    fetcher,
    { fallbackData: eventosIniciais },
  );

  // Rejeição aqui é engolida pelo .catch do chamador (convenção do M8:
  // falha de revalidação nunca vira erro da ação).
  async function aoSalvar() {
    await Promise.all([mutateVaga(), mutateEventos()]);
  }

  const router = useRouter();
  const [modalExcluir, setModalExcluir] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExcluir, setErroExcluir] = useState("");

  async function excluirVaga() {
    setErroExcluir("");
    setExcluindo(true);

    try {
      await fetcher(`/api/v1/vagas/${vagaInicial.id}`, { method: "DELETE" });
    } catch (e) {
      setExcluindo(false);
      setModalExcluir(false);
      setErroExcluir(e.body?.message || "Não foi possível excluir a vaga.");
      return;
    }

    router.push("/");
  }

  return (
    <>
      <Metadados
        titulo={vagaAtual.cargo}
        descricao={`Detalhes da candidatura em ${vagaAtual.empresa}.`}
        caminho={`/vagas/${vagaAtual.id}`}
      />
      <div className="flex min-h-screen flex-col">
        <Cabecalho usuario={usuario} />
        <main className="mx-auto w-full max-w-7xl px-4 pb-10 lg:px-8">
          <Link
            href="/"
            className="mt-6 inline-block text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-suave transition-colors hover:text-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento"
          >
            ← Board
          </Link>
          <div className="mt-2 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-2xl font-bold tracking-[-0.021em]">
                {vagaAtual.cargo}
              </h2>
              <p className="mt-1 text-sm text-suave">{vagaAtual.empresa}</p>
            </div>
            <button
              type="button"
              onClick={() => setModalExcluir(true)}
              className="shrink-0 rounded-lg px-3 py-1.5 text-sm text-perigo transition-colors hover:bg-perigo/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-perigo"
            >
              Excluir vaga
            </button>
          </div>
          {erroExcluir ? (
            <p className="mt-2 text-sm text-perigo">{erroExcluir}</p>
          ) : null}
          <div className="mt-6 rounded-2xl border border-borda bg-superficie px-6 py-5">
            <Trilho etapa={vagaAtual.etapa} />
          </div>
          <div className="mt-8 grid items-start gap-10 lg:grid-cols-[3fr,2fr]">
            <section className="rounded-2xl border border-borda bg-superficie p-6">
              <VagaEdicaoForm vagaInicial={vagaInicial} aoSalvar={aoSalvar} />
            </section>
            <section>
              <h3 className="text-lg font-bold tracking-[-0.012em]">
                Linha do tempo
              </h3>
              <div className="mt-4">
                <Timeline eventos={eventos} aoMudar={mutateEventos} />
              </div>
              <div className="mt-6">
                <EventoForm vagaId={vagaInicial.id} aoCriar={mutateEventos} />
              </div>
            </section>
          </div>
        </main>
      </div>
      {modalExcluir ? (
        <ModalConfirmacao
          titulo="Excluir vaga"
          mensagem={`Isso apaga a vaga "${vagaAtual.cargo} — ${vagaAtual.empresa}" e toda a sua linha do tempo, sem volta.`}
          textoConfirmar="Excluir definitivamente"
          confirmando={excluindo}
          aoConfirmar={excluirVaga}
          aoFechar={() => setModalExcluir(false)}
        />
      ) : null}
    </>
  );
}
