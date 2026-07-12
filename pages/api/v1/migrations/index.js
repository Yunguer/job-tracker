import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import migrator from "models/migrator.js";
import session from "models/session.js";
import user from "models/user.js";
import { ForbiddenError } from "infra/errors.js";

const router = createRouter();

router.get(getHandler);
router.post(postHandler);

export default router.handler(controller.errorHandlers);

// Migrações são operação administrativa: exige sessão válida (401 sem login)
// de um usuário com a flag admin (403 sem privilégio).
async function ensureAdmin(request) {
  const sessionToken = request.cookies.session_id;
  const sessionObject = await session.findOneValidByToken(sessionToken);
  const userFound = await user.findOneById(sessionObject.user_id);

  if (!userFound.admin) {
    throw new ForbiddenError({
      message: "Usuário não tem permissão para executar esta ação.",
      action: "Contate o administrador do sistema.",
    });
  }
}

async function getHandler(request, response) {
  await ensureAdmin(request);

  const pendingMigrations = await migrator.listPendingMigrations();
  return response.status(200).json(pendingMigrations);
}

async function postHandler(request, response) {
  await ensureAdmin(request);

  const migratedMigrations = await migrator.runPendingMigrations();

  if (migratedMigrations.length > 0) {
    return response.status(201).json(migratedMigrations);
  }

  return response.status(200).json(migratedMigrations);
}
