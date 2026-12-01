import { ApiError } from '../utils/ApiError.js';

export const validate = (validatorFn) => (req, res, next) => {
  const errors = validatorFn(req);
  if (errors && errors.length > 0) {
    return next(new ApiError(400, 'Validation failed', errors));
  }
  next();
};