const { ApiError } = require('../utils/apiResponse');

const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let { statusCode, message, errors } = err;

  // Prisma known error codes
  if (err.code === 'P2002') {
    statusCode = 409;
    message = `Duplicate value for: ${err.meta?.target?.join(', ') || 'unique field'}`;
  }
  if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Record not found';
  }
  if (err.code === 'P2003') {
    statusCode = 400;
    const field = err.meta?.field_name || 'a related record';
    message = `Invalid reference: ${field} does not point to a record that exists`;
  }

  statusCode = statusCode || 500;
  message = message || 'Internal server error';

  if (process.env.NODE_ENV !== 'production' && statusCode === 500) {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: errors || undefined,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = { notFound, errorHandler, ApiError };
