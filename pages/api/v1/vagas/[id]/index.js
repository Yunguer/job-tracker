import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import vaga from "models/vaga.js";

const router = createRouter();

router.use(controller.injectAuthenticatedUser);
router.get(getHandler);
router.patch(patchHandler);
router.delete(deleteHandler);

export default router.handler(controller.errorHandlers);

async function getHandler(request, response) {
  const vagaEncontrada = await vaga.findOneByIdAndUserId(
    request.query.id,
    request.context.user.id,
  );
  return response.status(200).json(vagaEncontrada);
}

async function patchHandler(request, response) {
  const vagaAtualizada = await vaga.update(
    request.query.id,
    request.context.user.id,
    request.body,
  );
  return response.status(200).json(vagaAtualizada);
}

async function deleteHandler(request, response) {
  const vagaExcluida = await vaga.deleteByIdAndUserId(
    request.query.id,
    request.context.user.id,
  );
  return response.status(200).json(vagaExcluida);
}
