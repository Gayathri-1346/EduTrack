/**
 * errorMiddleware — Global error handler for Express.
 * Must be registered LAST (after all routes) in app.js.
 */

// 404 handler — catches all unmatched routes
export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// Global error handler
export const errorHandler = (err, req, res, next) => {
  // Fallback status: if response already has a non-200 code use it, else 500
  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;

  console.error(`[ErrorHandler] ${err.message}`);
  if (process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  return res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};
