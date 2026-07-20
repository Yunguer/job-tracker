import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import session from "models/session.js";
import user from "models/user.js";
import { UnauthorizedError, ValidationError } from "infra/errors.js";

const router = createRouter();

router.get(getHandler);
router.delete(deleteHandler);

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

// Excluir a conta (LGPD). Exige sessão válida — mas a validação é feita
// aqui, não por middleware do router: o GET desta mesma rota responde 200
// com user null para anônimo e não pode virar 401. Confirmação é digitar
// o próprio username: a conta criada pelo Google tem senha aleatória que
// o dono nunca viu, então pedir senha impediria justamente ele de apagar
// os próprios dados.
async function deleteHandler(request, response) {
  const sessionToken = request.cookies.session_id;
  const sessionObject = await session.findOneValidByToken(sessionToken);
  const userFound = await user.findOneById(sessionObject.user_id);

  if (request.body?.confirmacao !== userFound.username) {
    throw new ValidationError({
      message: "A confirmação não confere.",
      action: "Digite exatamente o seu nome de usuário para excluir a conta.",
    });
  }

  // Numa corrida de dois DELETEs na mesma sessão, o segundo não acha mais
  // a linha: a conta está excluída do mesmo jeito, então responde com o
  // que já tínhamos em mãos em vez de estourar 500.
  const deletedUser = (await user.deleteById(userFound.id)) ?? userFound;
  controller.clearSessionCookie(response);

  response.setHeader(
    "Cache-Control",
    "no-store, no-cache, max-age=0, must-revalidate",
  );

  return response.status(200).json({
    id: deletedUser.id,
    username: deletedUser.username,
    email: deletedUser.email,
    created_at: deletedUser.created_at,
    updated_at: deletedUser.updated_at,
  });
}
