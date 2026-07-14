import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import evento from "models/evento.js";

const router = createRouter();

router.use(controller.injectAuthenticatedUser);
router.get(getHandler);
router.post(postHandler);

export default router.handler(controller.errorHandlers);

async function getHandler(request, response) {
  const eventosEncontrados = await evento.findAllByVagaIdAndUserId(
    request.query.id,
    request.context.user.id,
  );
  return response.status(200).json(eventosEncontrados);
}

async function postHandler(request, response) {
  const eventoCriado = await evento.create(
    request.query.id,
    request.context.user.id,
    request.body,
  );
  return response.status(201).json(eventoCriado);
}
