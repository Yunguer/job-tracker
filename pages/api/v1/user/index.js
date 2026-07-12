import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import session from "models/session.js";
import user from "models/user.js";
import { UnauthorizedError } from "infra/errors.js";

const router = createRouter();

router.get(getHandler);

export default router.handler(controller.errorHandlers);

// "Quem sou eu": é uma pergunta de sessão, não um recurso protegido. Sempre
// responde 200: { user: {...} } com sessão válida (renovando a janela) e
// { user: null } para o visitante anônimo — assim o navegador não registra
// um erro no console em toda visita.
async function getHandler(request, response) {
  const sessionToken = request.cookies.session_id;
  const loggedUser = await getLoggedUser(sessionToken, response);

  // Nunca cachear dados de sessão.
  response.setHeader(
    "Cache-Control",
    "no-store, no-cache, max-age=0, must-revalidate",
  );

  return response.status(200).json({ user: loggedUser });
}

// Devolve o usuário da sessão (renovando-a) ou null quando não há sessão
// ativa. Só o caso "sem sessão" (UnauthorizedError) vira null; erros reais
// continuam propagando (500).
async function getLoggedUser(sessionToken, response) {
  if (!sessionToken) return null;

  let sessionObject;
  try {
    sessionObject = await session.findOneValidByToken(sessionToken);
  } catch (error) {
    if (error instanceof UnauthorizedError) return null;
    throw error;
  }

  const renewedSession = await session.renew(sessionObject.id);
  controller.setSessionCookie(renewedSession.token, response);

  const userFound = await user.findOneById(sessionObject.user_id);

  return {
    id: userFound.id,
    username: userFound.username,
    email: userFound.email,
    created_at: userFound.created_at,
    updated_at: userFound.updated_at,
  };
}
