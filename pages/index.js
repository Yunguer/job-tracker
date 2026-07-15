import { useState } from "react";
import Head from "next/head";
import useSWR from "swr";
import Cabecalho from "components/Cabecalho.js";
import Coluna from "components/Coluna.js";
import VagaForm from "components/VagaForm.js";
import { ETAPAS, ETAPAS_LEGIVEIS } from "lib/etapas.js";
import { redirecionaSeAnonimo } from "lib/autenticacao-ssr.js";
import fetcher from "lib/fetcher.js";
import vaga from "models/vaga.js";

// O board chega pronto do servidor (sem flash e testável por integração);
// o SWR assume no cliente e revalida após cada mutação. O import do model
// é usado só aqui, então o Next o elimina do bundle do navegador.
export async function getServerSideProps(context) {
  const resultado = await redirecionaSeAnonimo(context);
  if (resultado.redirect) return resultado;

  const vagas = await vaga.findAllByUserId(resultado.props.usuario.id);

  return {
    props: {
      ...resultado.props,
      // Datas do driver (created_at/updated_at) viram strings serializáveis.
      vagasIniciais: JSON.parse(JSON.stringify(vagas)),
    },
  };
}

export default function Board({ usuario, vagasIniciais }) {
  const { data: vagas, mutate } = useSWR("/api/v1/vagas", fetcher, {
    fallbackData: vagasIniciais,
  });
  const [formAberto, setFormAberto] = useState(false);
  const [erro, setErro] = useState("");

  async function moverVaga(vagaAlvo, novaEtapa) {
    setErro("");
    try {
      await fetcher(`/api/v1/vagas/${vagaAlvo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ etapa: novaEtapa }),
      });
    } catch (e) {
      setErro(e.body?.message || "Não foi possível mover a vaga.");
      return;
    }
    // PATCH aplicado: falha na revalidação não pode virar erro da ação —
    // o board apenas fica desatualizado até a próxima revalidação.
    await mutate().catch(() => {});
  }

  return (
    <>
      <Head>
        <title>Board · Job Tracker</title>
      </Head>
      <div className="flex min-h-screen flex-col">
        <Cabecalho usuario={usuario} onNovaVaga={() => setFormAberto(true)} />
        {erro ? <p className="px-6 pb-2 text-sm text-red-600">{erro}</p> : null}
        <main className="flex flex-1 items-start gap-4 overflow-x-auto px-6 pb-6">
          {ETAPAS.map((etapa) => (
            <Coluna
              key={etapa}
              titulo={ETAPAS_LEGIVEIS[etapa]}
              vagas={vagas.filter((umaVaga) => umaVaga.etapa === etapa)}
              onMover={moverVaga}
            />
          ))}
        </main>
      </div>
      {formAberto ? (
        <VagaForm aoFechar={() => setFormAberto(false)} aoCriar={mutate} />
      ) : null}
    </>
  );
}
