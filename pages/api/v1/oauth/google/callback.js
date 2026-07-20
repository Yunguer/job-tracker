import crypto from "node:crypto";
import { createRouter } from "next-connect";
import * as cookie from "cookie";
import { decodeIdToken } from "arctic";
import controller from "infra/controller.js";
import { criaClienteGoogle } from "infra/oauth-google.js";
import user from "models/user.js";
import session from "models/session.js";
import usernameDoGoogle from "lib/usernameDoGoogle.js";
import { NotFoundError, ValidationError } from "infra/errors.js";

const router = createRouter();

router.get(getHandler);

export default router.handler(controller.errorHandlers);

// Volta do Google. O usuário chega NAVEGANDO, então falha nunca é JSON:
// limpa os cookies do fluxo e volta ao login com ?erro=oauth.
async function getHandler(request, response) {
  const { code, state } = request.query;
  const stateCookie = request.cookies.oauth_state;
  const codeVerifier = request.cookies.oauth_code_verifier;

  if (
    !code ||
    !state ||
    !stateCookie ||
    state !== stateCookie ||
    !codeVerifier
  ) {
    return falha(response);
  }

  let claims;
  try {
    const google = criaClienteGoogle();
    const tokens = await google.validateAuthorizationCode(code, codeVerifier);
    claims = decodeIdToken(tokens.idToken());
  } catch {
    return falha(response);
  }

  // E-mail não verificado permitiria tomar a conta de outra pessoa pelo
  // vínculo — recusa.
  if (!claims.email || claims.email_verified !== true) {
    return falha(response);
  }

  // Vínculo e sessão também protegidos: erro aqui (banco fora do ar,
  // corrida de e-mail duplicado no create) NUNCA pode virar JSON — o
  // usuário está navegando.
  let novaSessao;
  try {
    const usuarioEncontrado = await encontraOuCriaUsuario(claims);
    novaSessao = await session.create(usuarioEncontrado.id);
  } catch {
    return falha(response);
  }

  const base = {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  };
  response.setHeader("Set-Cookie", [
    cookie.serialize("session_id", novaSessao.token, {
      ...base,
      maxAge: session.EXPIRATION_IN_MILLISECONDS / 1000,
    }),
    cookie.serialize("oauth_state", "", { ...base, maxAge: -1 }),
    cookie.serialize("oauth_code_verifier", "", { ...base, maxAge: -1 }),
  ]);

  response.redirect(302, "/");
}

function falha(response) {
  const base = {
    path: "/",
    maxAge: -1,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  };
  response.setHeader("Set-Cookie", [
    cookie.serialize("oauth_state", "", base),
    cookie.serialize("oauth_code_verifier", "", base),
  ]);
  return response.redirect(302, "/login?erro=oauth");
}

// Vínculo por e-mail: conta existente entra; inexistente nasce com o
// primeiro nome do Google como username e senha aleatória forte (o login
// por senha fica sem uso para essas contas — sem fluxo de reset por ora).
async function encontraOuCriaUsuario(claims) {
  const email = claims.email;

  try {
    return await user.findOneByEmail(email);
  } catch (error) {
    if (!(error instanceof NotFoundError)) throw error;
  }

  const nome = usernameDoGoogle(claims);
  const senhaAleatoria = crypto.randomBytes(32).toString("hex");

  try {
    return await user.create({
      username: nome,
      email,
      password: senhaAleatoria,
    });
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error;
    // Username em uso (nome próprio colide mais que prefixo de e-mail):
    // UMA nova tentativa com sufixo aleatório.
    const sufixo = crypto.randomBytes(2).toString("hex");
    return await user.create({
      username: `${nome.slice(0, 25)}-${sufixo}`,
      email,
      password: senhaAleatoria,
    });
  }
}
