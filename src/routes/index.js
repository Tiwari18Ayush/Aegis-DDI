import { Router } from 'express';
import healthRoutes from './health.routes.js';
import prescriptionRoutes from './prescription.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/prescriptions', prescriptionRoutes);

export default router;