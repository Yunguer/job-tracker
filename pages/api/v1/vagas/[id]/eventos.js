import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import evento from "models/evento.js";

const router = createRouter();

router.use(controller.injectAuthenticatedUser);
router.post(postHandler);

export default router.handler(controller.errorHandlers);

async function postHandler(request, response) {
  const eventoCriado = await evento.create(
    request.query.id,
    request.context.user.id,
    request.body,
  );
  return response.status(201).json(eventoCriado);
}
