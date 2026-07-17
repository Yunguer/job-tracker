import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import evento from "models/evento.js";

const router = createRouter();

router.use(controller.injectAuthenticatedUser);
router.patch(patchHandler);
router.delete(deleteHandler);

export default router.handler(controller.errorHandlers);

async function patchHandler(request, response) {
  const eventoAtualizado = await evento.update(
    request.query.id,
    request.context.user.id,
    request.query.eventoId,
    request.body,
  );
  return response.status(200).json(eventoAtualizado);
}

async function deleteHandler(request, response) {
  const eventoExcluido = await evento.deleteByIdAndVagaIdAndUserId(
    request.query.id,
    request.context.user.id,
    request.query.eventoId,
  );
  return response.status(200).json(eventoExcluido);
}
