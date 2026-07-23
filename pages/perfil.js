import Cabecalho from "components/Cabecalho.js";
import Metadados from "components/Metadados.js";
import { ETAPAS, ETAPAS_LEGIVEIS } from "lib/etapas.js";
import { redirecionaSeAnonimo } from "lib/autenticacao-ssr.js";
import resumoDasVagas from "lib/resumoDasVagas.js";
import { frasePorDias } from "lib/tempoDeAplicacao.js";
import vaga from "models/vaga.js";
import evento from "models/evento.js";

// O resumo é calculado AQUI, no servidor, e viaja pronto como prop: o
// cliente não repete a conta de datas, então não há divergência de
// hidratação perto da meia-noite. Os imports de models são usados só
// neste getServerSideProps — o Next os elimina do bundle do navegador.
export async function getServerSideProps(context) {
  const resultado = await redirecionaSeAnonimo(context);
  if (resultado.redirect) return resultado;

  const vagas = await vaga.findAllByUserId(resultado.props.usuario.id);
  const totalEventos = await evento.countByUserId(resultado.props.usuario.id);

  return {
    props: {
      ...resultado.props,
      resumo: resumoDasVagas(vagas),
      totalEventos,
    },
  };
}

export default function Perfil({ usuario, resumo, totalEventos }) {
  return (
    <>
      <Metadados
        titulo="Perfil"
        descricao="Seu panorama de candidaturas."
        caminho="/perfil"
      />
      <div className="flex min-h-screen flex-col">
        <Cabecalho usuario={usuario} />
        <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8 lg:px-8">
          <h2 className="text-2xl font-bold tracking-[-0.021em]">
            {usuario.username}
          </h2>
          <p className="mt-1 text-sm text-suave">{usuario.email}</p>

          {resumo.total === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-borda px-6 py-12 text-center">
              <p className="text-lg font-semibold">Seu resumo aparece aqui</p>
              <p className="mt-2 text-sm text-suave">
                Assim que você adicionar vagas, esta página mostra o panorama da
                sua busca.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Numero rotulo="Vagas no total" valor={resumo.total} />
                <Numero rotulo="Ativas" valor={resumo.ativas} />
                <Numero
                  rotulo="Em processo"
                  valor={resumo.porEtapa.em_processo}
                />
                <Numero rotulo="Ofertas" valor={resumo.porEtapa.oferta} />
              </div>

              <h3 className="mt-12 text-lg font-bold tracking-[-0.012em]">
                Onde estão suas vagas
              </h3>
              <div
                aria-hidden="true"
                className="mt-4 flex h-3 overflow-hidden rounded-full bg-superficie-2"
              >
                {ETAPAS.filter((etapa) => resumo.porEtapa[etapa] > 0).map(
                  (etapa) => (
                    <div
                      key={etapa}
                      style={{
                        flexGrow: resumo.porEtapa[etapa],
                        backgroundColor: `var(--etapa-${etapa})`,
                      }}
                    />
                  ),
                )}
              </div>
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                {ETAPAS.map((etapa) => (
                  <li
                    key={etapa}
                    className="flex items-center gap-2 text-sm text-suave"
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: `var(--etapa-${etapa})` }}
                    />
                    {ETAPAS_LEGIVEIS[etapa]}
                    <span className="dado font-semibold text-principal">
                      {resumo.porEtapa[etapa]}
                    </span>
                  </li>
                ))}
              </ul>

              <h3 className="mt-12 text-lg font-bold tracking-[-0.012em]">
                Destaques
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Destaque
                  rotulo="Vagas com aplicação registrada"
                  valor={`${resumo.aplicadas}`}
                />
                <Destaque
                  rotulo="Eventos registrados"
                  valor={`${totalEventos}`}
                />
                {resumo.esperaMaisLonga ? (
                  <div className="rounded-2xl border border-borda bg-superficie p-5 sm:col-span-2">
                    <p className="text-xs uppercase tracking-[0.08em] text-suave">
                      Esperando há mais tempo
                    </p>
                    <p className="mt-2 font-semibold">
                      {`${resumo.esperaMaisLonga.cargo} — ${resumo.esperaMaisLonga.empresa}`}
                    </p>
                    <p className="dado mt-1 text-sm text-suave">
                      {`Aplicada ${frasePorDias(resumo.esperaMaisLonga.dias)}.`}
                    </p>
                  </div>
                ) : null}
              </div>
            </>
          )}
        </main>
      </div>
    </>
  );
}

function Numero({ rotulo, valor }) {
  return (
    <div className="rounded-2xl border border-borda bg-superficie p-5">
      <p className="dado text-3xl font-bold tracking-[-0.02em]">{valor}</p>
      <p className="mt-1 text-sm text-suave">{rotulo}</p>
    </div>
  );
}

function Destaque({ rotulo, valor }) {
  return (
    <div className="rounded-2xl border border-borda bg-superficie p-5">
      <p className="text-xs uppercase tracking-[0.08em] text-suave">{rotulo}</p>
      <p className="dado mt-2 text-2xl font-bold">{valor}</p>
    </div>
  );
}
