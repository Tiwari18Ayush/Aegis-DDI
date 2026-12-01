import { Router } from 'express';
import { prescriptionController } from '../controllers/prescription.controller.js';
import { validate } from '../middlewares/validate.js';

const router = Router();

const validateCheckRequest = (req) => {
  const errors = [];
  const { drugs, patientLabel } = req.body || {};

  if (!Array.isArray(drugs) || drugs.some((d) => typeof d !== 'string')) {
    errors.push('"drugs" must be an array of medication name strings.');
  }
  if (patientLabel !== undefined && typeof patientLabel !== 'string') {
    errors.push('"patientLabel" must be a string if provided.');
  }
  return errors;
};

router.post('/check', validate(validateCheckRequest), prescriptionController.checkPrescription);
router.get('/:id', prescriptionController.getPrescriptionById);

export default router;