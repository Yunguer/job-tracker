import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import authentication from "models/authentication.js";
import session from "models/session.js";

const router = createRouter();

router.post(postHandler);
router.delete(deleteHandler);

export default router.handler(controller.errorHandlers);

// Login: valida email/senha, cria sessão e grava o cookie.
async function postHandler(request, response) {
  const { email, password: providedPassword } = request.body || {};

  const authenticatedUser = await authentication.getAuthenticatedUser(
    email,
    providedPassword,
  );

  const newSession = await session.create(authenticatedUser.id);
  controller.setSessionCookie(newSession.token, response);

  return response.status(201).json(newSession);
}

// Logout: exige sessão válida, expira a sessão e limpa o cookie.
async function deleteHandler(request, response) {
  const sessionToken = request.cookies.session_id;
  const sessionObject = await session.findOneValidByToken(sessionToken);
  const expiredSession = await session.expireById(sessionObject.id);
  controller.clearSessionCookie(response);

  return response.status(200).json(expiredSession);
}
