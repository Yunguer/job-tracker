import { Google } from "arctic";

// Cliente do arctic para o fluxo do Google. ESM-only: este módulo só pode
// ser importado pelas rotas de OAuth — nunca por código que o Jest importa
// (models, orchestrator), senão a suíte quebra como toda dep ESM.
export function criaClienteGoogle() {
  return new Google(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URL,
  );
}
