import database from "infra/database.js";
import { ValidationError, NotFoundError, ServiceError } from "infra/errors.js";

// Colunas fixas do board (macro-status do card).
const ETAPAS = [
  "interessado",
  "aplicado",
  "em_processo",
  "oferta",
  "encerrado",
];

// Nome de exibição de cada etapa, usado no título do evento automático.
const ETAPAS_LEGIVEIS = {
  interessado: "Interessado",
  aplicado: "Aplicado",
  em_processo: "Em processo",
  oferta: "Oferta",
  encerrado: "Encerrado",
};

// Aceita apenas UUID bem-formado; qualquer outra coisa é o mesmo 404 do
// inexistente (evita erro cru do Postgres em cast de uuid e não vaza nada).
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
  // undefined = campo não enviado; null explícito é inválido (coluna NOT NULL).
  if (etapa === undefined) return;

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

function vagaNaoEncontrada() {
  return new NotFoundError({
    message: "A vaga informada não foi encontrada no sistema.",
    action: "Verifique o identificador e tente novamente.",
  });
}

async function findOneByIdAndUserId(vagaId, userId) {
  if (typeof vagaId !== "string" || !UUID_REGEX.test(vagaId)) {
    throw vagaNaoEncontrada();
  }

  const results = await database.query({
    text: `
      SELECT
        *
      FROM
        vagas
      WHERE
        id = $1
        AND user_id = $2
      LIMIT
        1
      ;`,
    values: [vagaId, userId],
  });

  if (results.rowCount === 0) {
    throw vagaNaoEncontrada();
  }

  return formatVaga(results.rows[0]);
}

const CAMPOS_ATUALIZAVEIS = [
  "empresa",
  "cargo",
  "descricao",
  "link",
  "etapa",
  "salario",
  "local_modalidade",
  "origem",
  "data_aplicacao",
];

async function update(vagaId, userId, vagaInputValues = {}) {
  const vagaAtual = await findOneByIdAndUserId(vagaId, userId);

  const algumCampo = CAMPOS_ATUALIZAVEIS.some(
    (campo) => vagaInputValues[campo] !== undefined,
  );
  if (!algumCampo) {
    throw new ValidationError({
      message: "Informe ao menos um campo para atualizar.",
      action: "Envie os campos que deseja alterar.",
    });
  }

  validateEmpresaECargo(vagaInputValues, { obrigatorios: false });
  validateCamposOpcionais(vagaInputValues);
  validateEtapa(vagaInputValues.etapa);
  validateDataAplicacao(vagaInputValues.data_aplicacao);

  // Mesma normalização do create — numa cópia, sem mutar o body da requisição.
  const valoresNormalizados = { ...vagaInputValues };
  if (typeof valoresNormalizados.empresa === "string") {
    valoresNormalizados.empresa = valoresNormalizados.empresa.trim();
  }
  if (typeof valoresNormalizados.cargo === "string") {
    valoresNormalizados.cargo = valoresNormalizados.cargo.trim();
  }

  const vagaAtualizada = { ...vagaAtual, ...valoresNormalizados };
  const etapaMudou = vagaAtualizada.etapa !== vagaAtual.etapa;

  // UPDATE da vaga + INSERT do evento automático precisam ser atômicos: um
  // client dedicado segura a transação (database.query abre um por consulta).
  let dbClient;
  try {
    dbClient = await database.getNewClient();
    await dbClient.query("BEGIN;");

    const results = await dbClient.query({
      text: `
        UPDATE
          vagas
        SET
          empresa = $3,
          cargo = $4,
          descricao = $5,
          link = $6,
          etapa = $7,
          salario = $8,
          local_modalidade = $9,
          origem = $10,
          data_aplicacao = $11,
          updated_at = timezone('utc', now())
        WHERE
          id = $1
          AND user_id = $2
        RETURNING
          *
        ;`,
      values: [
        vagaId,
        userId,
        vagaAtualizada.empresa,
        vagaAtualizada.cargo,
        vagaAtualizada.descricao,
        vagaAtualizada.link,
        vagaAtualizada.etapa,
        vagaAtualizada.salario,
        vagaAtualizada.local_modalidade,
        vagaAtualizada.origem,
        vagaAtualizada.data_aplicacao,
      ],
    });

    if (etapaMudou) {
      await dbClient.query({
        text: `
          INSERT INTO
            eventos (vaga_id, titulo, automatico)
          VALUES
            ($1, $2, true)
          ;`,
        values: [
          vagaId,
          `Movido para ${ETAPAS_LEGIVEIS[vagaAtualizada.etapa]}`,
        ],
      });
    }

    await dbClient.query("COMMIT;");
    return formatVaga(results.rows[0]);
  } catch (error) {
    try {
      await dbClient?.query("ROLLBACK;");
    } catch {
      // Conexão possivelmente perdida; o erro original é o que importa.
    }
    throw new ServiceError({
      message: "Erro ao conectar ou consultar o banco de dados.",
      cause: error,
    });
  } finally {
    await dbClient?.end();
  }
}

async function deleteByIdAndUserId(vagaId, userId) {
  const vagaEncontrada = await findOneByIdAndUserId(vagaId, userId);

  const results = await database.query({
    text: `
      DELETE FROM
        vagas
      WHERE
        id = $1
        AND user_id = $2
      RETURNING
        *
      ;`,
    values: [vagaEncontrada.id, userId],
  });

  return formatVaga(results.rows[0]);
}

const vaga = {
  create,
  findAllByUserId,
  findOneByIdAndUserId,
  update,
  deleteByIdAndUserId,
  ETAPAS,
};

export default vaga;
