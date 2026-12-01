import { ddiService } from '../services/ddi.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const prescriptionController = {
  checkPrescription: asyncHandler(async (req, res) => {
    const { drugs, patientLabel } = req.body;
    const result = await ddiService.evaluatePrescription({ drugs, patientLabel });

    return res
      .status(201)
      .json(new ApiResponse(201, result, 'Prescription fast check completed'));
  }),

  getPrescriptionById: asyncHandler(async (req, res) => {
    const record = await ddiService.getPrescriptionReport(req.params.id);

    return res
      .status(200)
      .json(new ApiResponse(200, record, 'Prescription report retrieved'));
  }),
};