import * as cookie from "cookie";
import {
  InternalServerError,
  MethodNotAllowedError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  ServiceError,
} from "infra/errors.js";
import session from "models/session.js";
import user from "models/user.js";

// Handlers do next-connect: método não suportado → 405; erros conhecidos mantêm o
// status; erros inesperados viram 500 (InternalServerError) sem vazar detalhes.

function onNoMatchHandler(request, response) {
  const publicErrorObject = new MethodNotAllowedError();
  response.status(publicErrorObject.statusCode).json(publicErrorObject);
}

function onErrorHandler(error, request, response) {
  if (
    error instanceof ValidationError ||
    error instanceof NotFoundError ||
    error instanceof UnauthorizedError ||
    error instanceof ForbiddenError ||
    error instanceof ServiceError
  ) {
    return response.status(error.statusCode).json(error);
  }

  const publicErrorObject = new InternalServerError({ cause: error });
  console.error(publicErrorObject);
  response.status(publicErrorObject.statusCode).json(publicErrorObject);
}

// Grava o cookie de sessão (HttpOnly; Secure só em produção) com a mesma
// validade da sessão.
function setSessionCookie(sessionToken, response) {
  const setCookie = cookie.serialize("session_id", sessionToken, {
    path: "/",
    maxAge: session.EXPIRATION_IN_MILLISECONDS / 1000,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  response.setHeader("Set-Cookie", setCookie);
}

// Invalida o cookie de sessão no navegador (logout).
function clearSessionCookie(response) {
  const setCookie = cookie.serialize("session_id", "invalid", {
    path: "/",
    maxAge: -1,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  response.setHeader("Set-Cookie", setCookie);
}

// Middleware para endpoints protegidos: valida a sessão (401 se ausente,
// inválida ou expirada), renova a janela deslizante, refresca o cookie e
// anexa o usuário em request.context.user.
async function injectAuthenticatedUser(request, response, next) {
  const sessionToken = request.cookies.session_id;
  const sessionObject = await session.findOneValidByToken(sessionToken);

  const renewedSession = await session.renew(sessionObject.id);
  setSessionCookie(renewedSession.token, response);

  const userFound = await user.findOneById(sessionObject.user_id);
  if (!request.context) request.context = {};
  request.context.user = userFound;

  return next();
}

const controller = {
  errorHandlers: {
    onNoMatch: onNoMatchHandler,
    onError: onErrorHandler,
  },
  setSessionCookie,
  clearSessionCookie,
  injectAuthenticatedUser,
};

export default controller;
