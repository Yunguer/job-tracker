import session from "models/session.js";
import { UnauthorizedError } from "infra/errors.js";

// getServerSideProps compartilhado das páginas de auth: quem já tem sessão
// válida não precisa de login/cadastro — vai direto para o board.
export async function redirecionaSeAutenticado(context) {
  const sessionToken = context.req.cookies?.session_id;

  if (sessionToken) {
    try {
      await session.findOneValidByToken(sessionToken);
      return { redirect: { destination: "/", permanent: false } };
    } catch (error) {
      // Sessão inválida/expirada renderiza a página normalmente;
      // qualquer outro erro (ex.: banco fora) segue para o 500.
      if (!(error instanceof UnauthorizedError)) throw error;
    }
  }

  return { props: {} };
}
