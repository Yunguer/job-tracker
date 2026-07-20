import { createRouter } from "next-connect";
import * as cookie from "cookie";
import { generateCodeVerifier, generateState } from "arctic";
import controller from "infra/controller.js";
import { criaClienteGoogle } from "infra/oauth-google.js";

const router = createRouter();

router.get(getHandler);

export default router.handler(controller.errorHandlers);

// Início do fluxo: state + PKCE em cookies curtos e redirect ao Google.
async function getHandler(request, response) {
  const google = criaClienteGoogle();
  const state = generateState();
  const codeVerifier = generateCodeVerifier();
  const url = google.createAuthorizationURL(state, codeVerifier, [
    "openid",
    "email",
    "profile",
  ]);

  const opcoes = {
    path: "/",
    maxAge: 600,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  };
  response.setHeader("Set-Cookie", [
    cookie.serialize("oauth_state", state, opcoes),
    cookie.serialize("oauth_code_verifier", codeVerifier, opcoes),
  ]);

  response.redirect(302, url.toString());
}
