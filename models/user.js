import database from "infra/database.js";
import password from "models/password.js";
import { ValidationError, NotFoundError } from "infra/errors.js";

async function create(userInputValues = {}) {
  validateRequiredFields(userInputValues);
  normalizeInputValues(userInputValues);
  await validateUniqueUsername(userInputValues.username);
  await validateUniqueEmail(userInputValues.email);
  await hashPasswordInObject(userInputValues);

  const newUser = await runInsertQuery(userInputValues);
  return newUser;

  async function runInsertQuery(userInputValues) {
    try {
      const results = await database.query({
        text: `
        INSERT INTO
          users (username, email, password)
        VALUES
          ($1, $2, $3)
        RETURNING
          *
        ;`,
        values: [
          userInputValues.username,
          userInputValues.email,
          userInputValues.password,
        ],
      });

      return results.rows[0];
    } catch (error) {
      throw translateUniqueConstraintError(error) || error;
    }
  }
}

async function findOneByEmail(email) {
  const userFound = await runSelectQuery(email);
  return userFound;

  async function runSelectQuery(email) {
    const results = await database.query({
      text: `
        SELECT
          *
        FROM
          users
        WHERE
          LOWER(email) = LOWER($1)
        LIMIT
          1
        ;`,
      values: [email],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message: "O email informado não foi encontrado no sistema.",
        action: "Verifique se o email está digitado corretamente.",
      });
    }

    return results.rows[0];
  }
}

async function findOneById(id) {
  const userFound = await runSelectQuery(id);
  return userFound;

  async function runSelectQuery(id) {
    const results = await database.query({
      text: `
        SELECT
          *
        FROM
          users
        WHERE
          id = $1
        LIMIT
          1
        ;`,
      values: [id],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message: "O id informado não foi encontrado no sistema.",
        action: "Verifique se o id está digitado corretamente.",
      });
    }

    return results.rows[0];
  }
}

// Exclusão definitiva da conta (direito de eliminação da LGPD). As FKs
// cascateiam: sessões e vagas do usuário somem, e a linha do tempo some
// com as vagas.
async function deleteById(id) {
  const results = await database.query({
    text: `
      DELETE FROM
        users
      WHERE
        id = $1
      RETURNING
        *
      ;`,
    values: [id],
  });

  return results.rows[0];
}

// Obrigatórios e limites validados aqui para virarem 400 com mensagem clara,
// em vez do erro cru do banco (que viraria 503/500).
function validateRequiredFields(userInputValues) {
  if (
    typeof userInputValues.username !== "string" ||
    userInputValues.username.trim() === ""
  ) {
    throw new ValidationError({
      message: "O username é obrigatório.",
      action: "Informe um username para realizar o cadastro.",
    });
  }

  if (userInputValues.username.trim().length > 30) {
    throw new ValidationError({
      message: "O username deve ter no máximo 30 caracteres.",
      action: "Escolha um username mais curto.",
    });
  }

  if (
    typeof userInputValues.email !== "string" ||
    userInputValues.email.trim() === ""
  ) {
    throw new ValidationError({
      message: "O email é obrigatório.",
      action: "Informe um email para realizar o cadastro.",
    });
  }

  if (
    !userInputValues.email.includes("@") ||
    userInputValues.email.trim().length > 254
  ) {
    throw new ValidationError({
      message: "O email informado é inválido.",
      action: "Verifique se o email está digitado corretamente.",
    });
  }

  if (
    typeof userInputValues.password !== "string" ||
    userInputValues.password === ""
  ) {
    throw new ValidationError({
      message: "A senha é obrigatória.",
      action: "Informe uma senha para realizar o cadastro.",
    });
  }
}

// Email é case-insensitive por convenção: guardamos minúsculo. Username preserva
// a capitalização escolhida; a unicidade é conferida com LOWER() nas queries,
// porque a constraint UNIQUE do banco é case-sensitive.
function normalizeInputValues(userInputValues) {
  userInputValues.username = userInputValues.username.trim();
  userInputValues.email = userInputValues.email.trim().toLowerCase();
}

async function validateUniqueUsername(username) {
  const results = await database.query({
    text: `
      SELECT
        username
      FROM
        users
      WHERE
        LOWER(username) = LOWER($1)
      ;`,
    values: [username],
  });

  if (results.rowCount > 0) {
    throw new ValidationError({
      message: "O username informado já está sendo utilizado.",
      action: "Utilize outro username para realizar o cadastro.",
    });
  }
}

async function validateUniqueEmail(email) {
  const results = await database.query({
    text: `
      SELECT
        email
      FROM
        users
      WHERE
        LOWER(email) = LOWER($1)
      ;`,
    values: [email],
  });

  if (results.rowCount > 0) {
    throw new ValidationError({
      message: "O email informado já está sendo utilizado.",
      action: "Utilize outro email para realizar o cadastro.",
    });
  }
}

async function hashPasswordInObject(userInputValues) {
  userInputValues.password = await password.hash(userInputValues.password);
}

// A checagem de duplicado (SELECT) e o INSERT não são atômicos: numa corrida,
// quem segura o duplicado é a constraint UNIQUE do banco (código 23505).
// Traduzimos esse caso para o mesmo ValidationError 400 do caminho comum.
function translateUniqueConstraintError(error) {
  const pgError = error?.cause;
  if (pgError?.code !== "23505") {
    return null;
  }

  if (
    pgError.constraint === "users_username_key" ||
    pgError.constraint === "users_username_lower_unique"
  ) {
    return new ValidationError({
      message: "O username informado já está sendo utilizado.",
      action: "Utilize outro username para realizar o cadastro.",
    });
  }

  if (
    pgError.constraint === "users_email_key" ||
    pgError.constraint === "users_email_lower_unique"
  ) {
    return new ValidationError({
      message: "O email informado já está sendo utilizado.",
      action: "Utilize outro email para realizar o cadastro.",
    });
  }

  return null;
}

const user = {
  create,
  findOneByEmail,
  findOneById,
  deleteById,
};

export default user;
