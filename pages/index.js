import { useState } from "react";
import useSWR from "swr";
import Cabecalho from "components/Cabecalho.js";
import Metadados from "components/Metadados.js";
import Coluna from "components/Coluna.js";
import VagaCard from "components/VagaCard.js";
import Trilho from "components/Trilho.js";
import VagaForm from "components/VagaForm.js";
import { ETAPAS, ETAPAS_LEGIVEIS } from "lib/etapas.js";
import { redirecionaSeAnonimo } from "lib/autenticacao-ssr.js";
import fetcher from "lib/fetcher.js";
import moverVagaNaLista from "lib/moverVagaNaLista.js";
import vaga from "models/vaga.js";

// O board chega pronto do servidor (sem flash e testável por integração);
// o SWR assume no cliente e revalida após cada mutação. O import do model
// é usado só aqui, então o Next o elimina do bundle do navegador.
export async function getServerSideProps(context) {
  const resultado = await redirecionaSeAnonimo(context);
  if (resultado.redirect) return resultado;

  const vagas = await vaga.findAllByUserId(resultado.props.usuario.id);

  // O board usa só estes campos — o resto (descrição, salário, link...)
  // não precisa viajar no __NEXT_DATA__ de todas as vagas.
  const vagasDoBoard = vagas.map((umaVaga) => ({
    id: umaVaga.id,
    cargo: umaVaga.cargo,
    empresa: umaVaga.empresa,
    etapa: umaVaga.etapa,
    data_aplicacao: umaVaga.data_aplicacao,
  }));

  return {
    props: {
      ...resultado.props,
      vagasIniciais: JSON.parse(JSON.stringify(vagasDoBoard)),
    },
  };
}

export default function Board({ usuario, vagasIniciais }) {
  const { data: vagas, mutate } = useSWR("/api/v1/vagas", fetcher, {
    fallbackData: vagasIniciais,
  });
  const [formAberto, setFormAberto] = useState(false);
  const [erro, setErro] = useState("");
  const [etapaAtiva, setEtapaAtiva] = useState(ETAPAS[0]);
  const boardVazio = vagas.length === 0;

  const vagasPorEtapa = Object.fromEntries(
    ETAPAS.map((etapa) => [
      etapa,
      vagas.filter((umaVaga) => umaVaga.etapa === etapa),
    ]),
  );

  async function moverVaga(vagaId, novaEtapa) {
    setErro("");
    try {
      await mutate(
        async (vagasAtuais) => {
          await fetcher(`/api/v1/vagas/${vagaId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ etapa: novaEtapa }),
          });
          return moverVagaNaLista(vagasAtuais ?? vagas, vagaId, novaEtapa);
        },
        {
          // O card muda de coluna na hora; se o PATCH falhar o SWR reverte
          // sozinho e o catch mostra o erro. A revalidação final sincroniza
          // com o servidor sem virar erro da ação (convenção do M8).
          optimisticData: (vagasAtuais) =>
            moverVagaNaLista(vagasAtuais ?? vagas, vagaId, novaEtapa),
          rollbackOnError: true,
          revalidate: true,
        },
      );
    } catch (e) {
      setErro(e.body?.message || "Não foi possível mover a vaga.");
    }
  }

  return (
    <>
      <Metadados
        titulo="Board"
        descricao="Seu quadro de candidaturas."
        caminho="/"
      />
      <div className="flex min-h-screen flex-col">
        <Cabecalho usuario={usuario} onNovaVaga={() => setFormAberto(true)} />
        {erro ? (
          <p className="px-4 pt-3 text-sm text-perigo lg:px-8">{erro}</p>
        ) : null}
        {boardVazio ? (
          <main className="flex flex-1 flex-col items-center justify-center px-6 pb-16 text-center">
            <div
              aria-hidden="true"
              className="w-full max-w-md opacity-50 grayscale"
            >
              <Trilho etapa="interessado" />
            </div>
            <h2 className="mt-10 text-2xl font-bold tracking-[-0.021em]">
              Sua primeira vaga começa aqui.
            </h2>
            <p className="mt-2 text-sm text-suave">
              Adicione uma vaga para vê-la percorrer o trilho.
            </p>
            <button
              type="button"
              onClick={() => setFormAberto(true)}
              className="mt-6 rounded-lg bg-acento px-4 py-2 text-sm font-medium text-white transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento focus-visible:ring-offset-2 focus-visible:ring-offset-fundo active:scale-[0.98]"
            >
              + Nova vaga
            </button>
          </main>
        ) : (
          <>
            <main className="hidden flex-1 overflow-x-auto px-8 pb-8 pt-6 lg:block">
              <div className="mx-auto grid w-fit grid-cols-[repeat(5,minmax(280px,420px))] gap-4">
                {ETAPAS.map((etapa, indice) => (
                  <div
                    key={etapa}
                    className="anima-entrada"
                    style={{ animationDelay: `${indice * 40}ms` }}
                  >
                    <Coluna
                      etapa={etapa}
                      titulo={ETAPAS_LEGIVEIS[etapa]}
                      vagas={vagasPorEtapa[etapa]}
                      onMover={moverVaga}
                    />
                  </div>
                ))}
              </div>
            </main>
            <main className="flex-1 lg:hidden">
              <div
                role="tablist"
                aria-label="Etapas"
                className="flex gap-1 overflow-x-auto border-b border-borda px-2"
              >
                {ETAPAS.map((etapa) => {
                  const ativa = etapa === etapaAtiva;
                  return (
                    <button
                      key={etapa}
                      type="button"
                      role="tab"
                      aria-selected={ativa}
                      onClick={() => setEtapaAtiva(etapa)}
                      className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento ${
                        ativa
                          ? "font-semibold text-principal"
                          : "border-transparent text-suave"
                      }`}
                      style={
                        ativa
                          ? { borderBottomColor: `var(--etapa-${etapa})` }
                          : undefined
                      }
                    >
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: `var(--etapa-${etapa})` }}
                      />
                      {ETAPAS_LEGIVEIS[etapa]}
                      <span className="dado text-xs">
                        {vagasPorEtapa[etapa].length}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-col gap-2 p-4">
                {vagasPorEtapa[etapaAtiva].length === 0 ? (
                  <p className="rounded-lg border border-dashed border-borda px-3 py-6 text-center text-sm text-suave">
                    {`Nada em ${ETAPAS_LEGIVEIS[etapaAtiva]} ainda.`}
                  </p>
                ) : (
                  vagasPorEtapa[etapaAtiva].map((umaVaga) => (
                    <VagaCard
                      key={umaVaga.id}
                      vaga={umaVaga}
                      onMover={moverVaga}
                    />
                  ))
                )}
              </div>
            </main>
          </>
        )}
      </div>
      {formAberto ? (
        <VagaForm aoFechar={() => setFormAberto(false)} aoCriar={mutate} />
      ) : null}
    </>
  );
}
