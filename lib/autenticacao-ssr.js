import session from "models/session.js";
import user from "models/user.js";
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

// getServerSideProps compartilhado das páginas privadas: sem sessão válida,
// vai para o login; com sessão, entrega o usuário como prop (só campos
// serializáveis — nada de datas do driver).
export async function redirecionaSeAnonimo(context) {
  const paraLogin = { redirect: { destination: "/login", permanent: false } };
  const sessionToken = context.req.cookies?.session_id;

  if (!sessionToken) return paraLogin;

  try {
    const sessionObject = await session.findOneValidByToken(sessionToken);
    const usuarioData = await user.findOneById(sessionObject.user_id);

    return {
      props: {
        usuario: {
          id: usuarioData.id,
          username: usuarioData.username,
          email: usuarioData.email,
        },
      },
    };
  } catch (error) {
    // Sessão inválida/expirada manda para o login; qualquer outro erro
    // (ex.: banco fora) segue para o 500.
    if (error instanceof UnauthorizedError) return paraLogin;
    throw error;
  }
}
