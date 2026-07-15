import Head from "next/head";
import Cabecalho from "components/Cabecalho.js";
import Coluna from "components/Coluna.js";
import { ETAPAS, ETAPAS_LEGIVEIS } from "lib/etapas.js";
import { redirecionaSeAnonimo } from "lib/autenticacao-ssr.js";

export async function getServerSideProps(context) {
  return await redirecionaSeAnonimo(context);
}

export default function Board({ usuario }) {
  return (
    <>
      <Head>
        <title>Board · Job Tracker</title>
      </Head>
      <div className="flex min-h-screen flex-col">
        <Cabecalho usuario={usuario} />
        <main className="flex flex-1 items-start gap-4 overflow-x-auto px-6 pb-6">
          {ETAPAS.map((etapa) => (
            <Coluna key={etapa} titulo={ETAPAS_LEGIVEIS[etapa]} vagas={[]} />
          ))}
        </main>
      </div>
    </>
  );
}
