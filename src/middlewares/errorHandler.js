import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export function errorHandler(err, req, res, next) {
  let error = err;

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    error = new ApiError(400, 'Malformed JSON request body');
  }

  if (err.code === '22P02') {
    error = new ApiError(400, 'Invalid input syntax (e.g., malformed UUID)');
  } else if (err.code === '23505') {
    error = new ApiError(409, 'Duplicate record violates unique constraint');
  } else if (err.code === '23503') {
    error = new ApiError(400, 'Referenced resource does not exist');
  }

  const statusCode = error.statusCode || 500;
  const message = error.isOperational ? error.message : 'Internal Server Error';

  if (statusCode >= 500) {
    console.error(`[ERROR] [${req.id || 'no-id'}]`, err);
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    requestId: req.id,
    ...(error.details && { details: error.details }),
    ...(env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}