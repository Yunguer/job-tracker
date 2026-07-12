import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import vaga from "models/vaga.js";

const router = createRouter();

router.use(controller.injectAuthenticatedUser);
router.get(getHandler);
router.post(postHandler);

export default router.handler(controller.errorHandlers);

async function getHandler(request, response) {
  const vagas = await vaga.findAllByUserId(request.context.user.id);
  return response.status(200).json(vagas);
}

async function postHandler(request, response) {
  const newVaga = await vaga.create(request.context.user.id, request.body);
  return response.status(201).json(newVaga);
}
