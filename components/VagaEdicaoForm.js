import { useState } from "react";
import fetcher from "lib/fetcher.js";
import { Campo } from "components/FormularioAuth.js";
import { ETAPAS, ETAPAS_LEGIVEIS } from "lib/etapas.js";

// Formulário de edição da vaga: estado inicializa dos props SSR (a página
// nasce fresca a cada visita) e o PATCH envia o conjunto completo, com ""
// virando null nos opcionais. aoSalvar (opcional) roda após o PATCH dar
// certo — a página usa para revalidar a linha do tempo, já que mudar a
// etapa gera evento automático no servidor.
export default function VagaEdicaoForm({ vagaInicial, aoSalvar }) {
  const [campos, setCampos] = useState({
    empresa: vagaInicial.empresa,
    cargo: vagaInicial.cargo,
    descricao: vagaInicial.descricao ?? "",
    link: vagaInicial.link ?? "",
    etapa: vagaInicial.etapa,
    salario: vagaInicial.salario ?? "",
    local_modalidade: vagaInicial.local_modalidade ?? "",
    origem: vagaInicial.origem ?? "",
    data_aplicacao: vagaInicial.data_aplicacao ?? "",
  });
  const [estado, setEstado] = useState("ocioso"); // ocioso | salvando | salvo
  const [erro, setErro] = useState("");

  function atualiza(nome) {
    return (valor) => setCampos((atuais) => ({ ...atuais, [nome]: valor }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setErro("");
    setEstado("salvando");

    try {
      await fetcher(`/api/v1/vagas/${vagaInicial.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          empresa: campos.empresa,
          cargo: campos.cargo,
          descricao: campos.descricao || null,
          link: campos.link || null,
          etapa: campos.etapa,
          salario: campos.salario || null,
          local_modalidade: campos.local_modalidade || null,
          origem: campos.origem || null,
          data_aplicacao: campos.data_aplicacao || null,
        }),
      });
    } catch (e) {
      setErro(e.body?.message || "Não foi possível salvar.");
      setEstado("ocioso");
      return;
    }

    setEstado("salvo");
    // Salvo: falha na revalidação da timeline não pode virar erro do form.
    if (aoSalvar) await aoSalvar().catch(() => {});
    setTimeout(() => setEstado("ocioso"), 2000);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo
          id="empresa"
          rotulo="Empresa"
          type="text"
          value={campos.empresa}
          onChange={atualiza("empresa")}
        />
        <Campo
          id="cargo"
          rotulo="Cargo"
          type="text"
          value={campos.cargo}
          onChange={atualiza("cargo")}
        />
        <div className="flex flex-col gap-1">
          <label htmlFor="etapa" className="text-sm font-medium text-suave">
            Etapa
          </label>
          <select
            id="etapa"
            value={campos.etapa}
            onChange={(e) => atualiza("etapa")(e.target.value)}
            className="rounded-lg border border-borda bg-superficie p-3 outline-none transition-colors focus:border-acento"
          >
            {ETAPAS.map((etapa) => (
              <option key={etapa} value={etapa}>
                {ETAPAS_LEGIVEIS[etapa]}
              </option>
            ))}
          </select>
        </div>
        <Campo
          id="data_aplicacao"
          rotulo="Data da aplicação"
          type="date"
          value={campos.data_aplicacao}
          onChange={atualiza("data_aplicacao")}
          required={false}
        />
        <Campo
          id="salario"
          rotulo="Salário"
          type="text"
          value={campos.salario}
          onChange={atualiza("salario")}
          required={false}
        />
        <Campo
          id="local_modalidade"
          rotulo="Local / modalidade"
          type="text"
          value={campos.local_modalidade}
          onChange={atualiza("local_modalidade")}
          required={false}
        />
        <Campo
          id="origem"
          rotulo="Origem"
          type="text"
          value={campos.origem}
          onChange={atualiza("origem")}
          required={false}
        />
        <Campo
          id="link"
          rotulo="Link da vaga"
          type="url"
          value={campos.link}
          onChange={atualiza("link")}
          required={false}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="descricao" className="text-sm font-medium text-suave">
          Descrição
        </label>
        <textarea
          id="descricao"
          value={campos.descricao}
          onChange={(e) => atualiza("descricao")(e.target.value)}
          rows={4}
          className="rounded-lg border border-borda bg-superficie p-3 outline-none transition-colors focus:border-acento"
        />
      </div>
      {erro ? <p className="text-sm text-perigo">{erro}</p> : null}
      <div className="flex items-center justify-end gap-3">
        {estado === "salvo" ? (
          <span className="dado text-sm text-suave">Salvo.</span>
        ) : null}
        <button
          type="submit"
          disabled={estado === "salvando"}
          className="rounded-lg bg-acento px-5 py-3 text-sm font-medium text-white transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acento focus-visible:ring-offset-2 focus-visible:ring-offset-superficie disabled:opacity-50"
        >
          {estado === "salvando" ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </form>
  );
}
