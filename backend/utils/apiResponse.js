/**
 * Standardized API response helpers
 */
export const sendSuccess = (res, statusCode = 200, message = 'Success', data = null, meta = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
  });
};

export const sendError = (res, statusCode = 500, message = 'Internal Server Error', errors = null) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};
