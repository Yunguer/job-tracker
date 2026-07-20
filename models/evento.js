import database from "infra/database.js";
import vaga from "models/vaga.js";
import { NotFoundError, ValidationError } from "infra/errors.js";

// Aceita apenas UUID bem-formado; qualquer outra coisa é o mesmo 404 do
// inexistente (evita erro cru do Postgres em cast de uuid e não vaza nada).
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function create(vagaId, userId, eventoInputValues = {}) {
  // Reusa o 404 idêntico do model vaga p/ alheia/inexistente/id malformado.
  await vaga.findOneByIdAndUserId(vagaId, userId);

  validateTitulo(eventoInputValues.titulo);
  validateNota(eventoInputValues.nota);
  validateDataEvento(eventoInputValues.data_evento);

  const results = await database.query({
    text: `
      INSERT INTO
        eventos (vaga_id, titulo, nota, data_evento)
      VALUES
        ($1, $2, $3, $4)
      RETURNING
        *
      ;`,
    values: [
      vagaId,
      eventoInputValues.titulo.trim(),
      eventoInputValues.nota ?? null,
      eventoInputValues.data_evento ?? dataLocalDeHoje(),
    ],
  });

  return formatEvento(results.rows[0]);
}

async function findAllByVagaIdAndUserId(vagaId, userId) {
  // Reusa o 404 idêntico do model vaga p/ alheia/inexistente/id malformado.
  await vaga.findOneByIdAndUserId(vagaId, userId);

  const results = await database.query({
    text: `
      SELECT
        *
      FROM
        eventos
      WHERE
        vaga_id = $1
      ORDER BY
        data_evento DESC,
        created_at DESC
      ;`,
    values: [vagaId],
  });

  return results.rows.map(formatEvento);
}

// Quantos eventos o usuário já registrou, somando todas as vagas dele.
// O JOIN é o que garante o escopo: eventos não têm user_id próprio.
async function countByUserId(userId) {
  const results = await database.query({
    text: `
      SELECT
        count(*)::int AS total
      FROM
        eventos
      INNER JOIN
        vagas ON vagas.id = eventos.vaga_id
      WHERE
        vagas.user_id = $1
      ;`,
    values: [userId],
  });

  return results.rows[0].total;
}

function eventoNaoEncontrado() {
  return new NotFoundError({
    message: "O evento não foi encontrado no sistema.",
    action: "Verifique o identificador e tente novamente.",
  });
}

// Guarda comum de edição/exclusão: dono da vaga (404 do model vaga),
// evento bem-formado/existente/da vaga (404 idêntico entre si) e manual —
// evento automático é o histórico do sistema e não pode ser alterado.
async function findOneEditavel(vagaId, userId, eventoId) {
  await vaga.findOneByIdAndUserId(vagaId, userId);

  if (typeof eventoId !== "string" || !UUID_REGEX.test(eventoId)) {
    throw eventoNaoEncontrado();
  }

  const results = await database.query({
    text: `
      SELECT
        *
      FROM
        eventos
      WHERE
        id = $1
        AND vaga_id = $2
      LIMIT
        1
      ;`,
    values: [eventoId, vagaId],
  });

  if (results.rowCount === 0) {
    throw eventoNaoEncontrado();
  }

  if (results.rows[0].automatico) {
    throw new ValidationError({
      message: "O evento automático não pode ser alterado.",
      action: "Edite ou exclua apenas eventos criados por você.",
    });
  }

  return formatEvento(results.rows[0]);
}

async function update(vagaId, userId, eventoId, eventoInputValues = {}) {
  const eventoAtual = await findOneEditavel(vagaId, userId, eventoId);

  const algumCampo = ["titulo", "nota", "data_evento"].some(
    (campo) => eventoInputValues[campo] !== undefined,
  );
  if (!algumCampo) {
    throw new ValidationError({
      message: "Informe ao menos um campo para atualizar.",
      action: "Envie os campos que deseja alterar.",
    });
  }

  if (eventoInputValues.titulo !== undefined) {
    validateTitulo(eventoInputValues.titulo);
  }
  validateNota(eventoInputValues.nota);
  if (eventoInputValues.data_evento !== undefined) {
    // No update, null não vira "hoje": evento sempre tem data.
    if (eventoInputValues.data_evento === null) {
      throw dataEventoInvalida();
    }
    validateDataEvento(eventoInputValues.data_evento);
  }

  const eventoAtualizado = {
    titulo:
      eventoInputValues.titulo !== undefined
        ? eventoInputValues.titulo.trim()
        : eventoAtual.titulo,
    nota:
      eventoInputValues.nota !== undefined
        ? eventoInputValues.nota
        : eventoAtual.nota,
    data_evento:
      eventoInputValues.data_evento !== undefined
        ? eventoInputValues.data_evento
        : eventoAtual.data_evento,
  };

  const results = await database.query({
    text: `
      UPDATE
        eventos
      SET
        titulo = $3,
        nota = $4,
        data_evento = $5
      WHERE
        id = $1
        AND vaga_id = $2
      RETURNING
        *
      ;`,
    values: [
      eventoId,
      vagaId,
      eventoAtualizado.titulo,
      eventoAtualizado.nota,
      eventoAtualizado.data_evento,
    ],
  });

  return formatEvento(results.rows[0]);
}

async function deleteByIdAndVagaIdAndUserId(vagaId, userId, eventoId) {
  const eventoExcluido = await findOneEditavel(vagaId, userId, eventoId);

  await database.query({
    text: `
      DELETE FROM
        eventos
      WHERE
        id = $1
        AND vaga_id = $2
      ;`,
    values: [eventoId, vagaId],
  });

  return eventoExcluido;
}

function validateTitulo(titulo) {
  if (typeof titulo !== "string" || titulo.trim() === "") {
    throw new ValidationError({
      message: "O título é obrigatório.",
      action: "Informe o título do evento.",
    });
  }
  if (titulo.trim().length > 100) {
    throw new ValidationError({
      message: "O título deve ter no máximo 100 caracteres.",
      action: "Use um título mais curto.",
    });
  }
}

function validateNota(nota) {
  if (nota === undefined || nota === null) return;

  if (typeof nota !== "string") {
    throw new ValidationError({
      message: "O campo nota é inválido.",
      action: "Verifique o valor enviado e tente novamente.",
    });
  }
}

function validateDataEvento(dataEvento) {
  if (dataEvento === undefined || dataEvento === null) return;

  const formatoValido =
    typeof dataEvento === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(dataEvento) &&
    !Number.isNaN(Date.parse(dataEvento));

  if (!formatoValido) {
    throw dataEventoInvalida();
  }
}

function dataEventoInvalida() {
  return new ValidationError({
    message: "A data do evento é inválida.",
    action: "Use o formato AAAA-MM-DD.",
  });
}

// O driver devolve colunas `date` como Date (meia-noite LOCAL); a API fala
// "YYYY-MM-DD". Formatar pelas partes locais evita o deslocamento de um dia
// que o toISOString (UTC) causaria em fusos a leste do UTC.
function formatEvento(eventoRow) {
  if (!eventoRow) return eventoRow;
  return {
    ...eventoRow,
    data_evento: formatDataEvento(eventoRow.data_evento),
  };
}

function formatDataEvento(valor) {
  if (!valor) return null;
  const data = new Date(valor);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function dataLocalDeHoje() {
  return formatDataEvento(new Date());
}

const evento = {
  create,
  findAllByVagaIdAndUserId,
  countByUserId,
  update,
  deleteByIdAndVagaIdAndUserId,
};

export default evento;
