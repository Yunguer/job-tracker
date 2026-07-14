import database from "infra/database.js";
import vaga from "models/vaga.js";
import { ValidationError } from "infra/errors.js";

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
    throw new ValidationError({
      message: "A data do evento é inválida.",
      action: "Use o formato AAAA-MM-DD.",
    });
  }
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
};

export default evento;
