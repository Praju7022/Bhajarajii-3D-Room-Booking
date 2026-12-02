/**
 * Async handler utility to wrap route controllers and eliminate repetitive try-catch blocks
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
