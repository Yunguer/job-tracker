import database from "infra/database.js";
import { ValidationError, NotFoundError } from "infra/errors.js";

// Colunas fixas do board (macro-status do card).
const ETAPAS = [
  "interessado",
  "aplicado",
  "em_processo",
  "oferta",
  "encerrado",
];

// Campos de texto opcionais e seus limites no banco (null = sem limite).
const CAMPOS_OPCIONAIS = {
  descricao: null,
  link: 2000,
  salario: 100,
  local_modalidade: 100,
  origem: 100,
};

async function create(userId, vagaInputValues = {}) {
  validateEmpresaECargo(vagaInputValues, { obrigatorios: true });
  validateCamposOpcionais(vagaInputValues);
  validateEtapa(vagaInputValues.etapa);
  validateDataAplicacao(vagaInputValues.data_aplicacao);

  const results = await database.query({
    text: `
      INSERT INTO
        vagas (user_id, empresa, cargo, descricao, link, etapa, salario,
               local_modalidade, origem, data_aplicacao)
      VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING
        *
      ;`,
    values: [
      userId,
      vagaInputValues.empresa.trim(),
      vagaInputValues.cargo.trim(),
      vagaInputValues.descricao ?? null,
      vagaInputValues.link ?? null,
      vagaInputValues.etapa ?? "interessado",
      vagaInputValues.salario ?? null,
      vagaInputValues.local_modalidade ?? null,
      vagaInputValues.origem ?? null,
      vagaInputValues.data_aplicacao ?? null,
    ],
  });

  return formatVaga(results.rows[0]);
}

async function findAllByUserId(userId) {
  const results = await database.query({
    text: `
      SELECT
        *
      FROM
        vagas
      WHERE
        user_id = $1
      ORDER BY
        updated_at DESC
      ;`,
    values: [userId],
  });

  return results.rows.map(formatVaga);
}

// O driver devolve colunas `date` como Date (meia-noite LOCAL); a API fala
// "YYYY-MM-DD". Formatar pelas partes locais evita o deslocamento de um dia
// que o toISOString (UTC) causaria em fusos a leste do UTC.
function formatVaga(vagaRow) {
  if (!vagaRow) return vagaRow;
  return {
    ...vagaRow,
    data_aplicacao: formatDataAplicacao(vagaRow.data_aplicacao),
  };
}

function formatDataAplicacao(valor) {
  if (!valor) return null;
  const data = new Date(valor);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function validateEmpresaECargo(vagaInputValues, { obrigatorios }) {
  const { empresa, cargo } = vagaInputValues;

  if (empresa !== undefined || obrigatorios) {
    if (typeof empresa !== "string" || empresa.trim() === "") {
      throw new ValidationError({
        message: "A empresa é obrigatória.",
        action: "Informe a empresa da vaga.",
      });
    }
    if (empresa.trim().length > 100) {
      throw new ValidationError({
        message: "A empresa deve ter no máximo 100 caracteres.",
        action: "Use um nome mais curto.",
      });
    }
  }

  if (cargo !== undefined || obrigatorios) {
    if (typeof cargo !== "string" || cargo.trim() === "") {
      throw new ValidationError({
        message: "O cargo é obrigatório.",
        action: "Informe o cargo da vaga.",
      });
    }
    if (cargo.trim().length > 100) {
      throw new ValidationError({
        message: "O cargo deve ter no máximo 100 caracteres.",
        action: "Use um nome mais curto.",
      });
    }
  }
}

function validateCamposOpcionais(vagaInputValues) {
  for (const [campo, limite] of Object.entries(CAMPOS_OPCIONAIS)) {
    const valor = vagaInputValues[campo];
    if (valor === undefined || valor === null) continue;

    if (typeof valor !== "string" || (limite && valor.length > limite)) {
      throw new ValidationError({
        message: `O campo ${campo} é inválido.`,
        action: "Verifique o valor enviado e tente novamente.",
      });
    }
  }
}

function validateEtapa(etapa) {
  if (etapa === undefined || etapa === null) return;

  if (!ETAPAS.includes(etapa)) {
    throw new ValidationError({
      message: "A etapa informada é inválida.",
      action: `Utilize uma das etapas: ${ETAPAS.join(", ")}.`,
    });
  }
}

function validateDataAplicacao(dataAplicacao) {
  if (dataAplicacao === undefined || dataAplicacao === null) return;

  const formatoValido =
    typeof dataAplicacao === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(dataAplicacao) &&
    !Number.isNaN(Date.parse(dataAplicacao));

  if (!formatoValido) {
    throw new ValidationError({
      message: "A data de aplicação é inválida.",
      action: "Use o formato AAAA-MM-DD.",
    });
  }
}

const vaga = {
  create,
  findAllByUserId,
  ETAPAS,
};

export default vaga;
