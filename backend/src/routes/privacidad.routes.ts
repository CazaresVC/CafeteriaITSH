import { Router } from 'express';
import * as privacidadController from '../controllers/privacidad.controller';
import { requireAuth } from '../middlewares/requireAuth';
import { validate } from '../middlewares/validate';
import { consentimientoSchema } from '../utils/schemas';

const router = Router();

router.get('/exportar', requireAuth, privacidadController.exportar);
router.delete('/mios', requireAuth, privacidadController.anonimizar);
router.patch(
  '/consentimiento',
  requireAuth,
  validate(consentimientoSchema),
  privacidadController.actualizarConsentimiento,
);

export default router;
