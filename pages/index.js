import Head from "next/head";
import useSWR from "swr";
import Cabecalho from "components/Cabecalho.js";
import Coluna from "components/Coluna.js";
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
  const { data: vagas } = useSWR("/api/v1/vagas", fetcher, {
    fallbackData: vagasIniciais,
  });

  return (
    <>
      <Head>
        <title>Board · Job Tracker</title>
      </Head>
      <div className="flex min-h-screen flex-col">
        <Cabecalho usuario={usuario} />
        <main className="flex flex-1 items-start gap-4 overflow-x-auto px-6 pb-6">
          {ETAPAS.map((etapa) => (
            <Coluna
              key={etapa}
              titulo={ETAPAS_LEGIVEIS[etapa]}
              vagas={vagas.filter((umaVaga) => umaVaga.etapa === etapa)}
            />
          ))}
        </main>
      </div>
    </>
  );
}
