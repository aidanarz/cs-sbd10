// Custom AppError class for operational errors
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
} 

// Handle PostgreSQ
const handleDuplicateKeyError = (err) => {
  const match = err.detail?.match(/Key \((.*?)\)=\((.*?)\) already exists/);
  const field = match ? match[1] : 'field';
  const value = match ? match[2] : 'value';
  const message = `${field} '${value}' already exists. Please use another value.`;
  return new AppError(message, 400);
};

const handleForeignKeyError = (err) => {
  const message = 'Invalid reference. The resource you are trying to reference does not exist.';
  return new AppError(message, 400);
};

const handleInvalidDataType = (err) => {
  const message = 'Invalid data type provided. Please check your input.';
  return new AppError(message, 400);
};

const handleValidationError = (err) => {
  const errors = err.errors || [];
  const message = errors.map(e => e.msg).join('. ');
  return new AppError(message || 'Validation failed', 400);
};

// Send error, full details
const sendErrorDev = (err, req, res) => {
  console.error('ERROR', err);
  res.status(err.statusCode).json({
    success: false,
    message: err.message,
    error: err,
    stack: err.stack,
    payload: null,
  });
};

// Send error, limited details
const sendErrorProd = (err, req, res) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      payload: null,
    });
  }

  else {
    console.error('ERROR', err);
    res.status(500).json({
      success: false,
      message: 'Something went wrong on the server',
      payload: null,
    });
  }
};

const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, req, res);
  } else {
    let error = { ...err };
    error.message = err.message;
    error.name = err.name;

    // Handle specific error 
    if (err.code === '23505') error = handleDuplicateKeyError(err); // PostgreSQL unique violation
    if (err.code === '23503') error = handleForeignKeyError(err); // PostgreSQL foreign key violation
    if (err.code === '22P02' || err.code === '23502') error = handleInvalidDataType(err); // PostgreSQL invalid data type
    if (err.name === 'ValidationError') error = handleValidationError(err); // Validation error

    sendErrorProd(error, req, res);
  }
};

const notFoundHandler = (req, res, next) => {
  const err = new AppError(`Route ${req.originalUrl} not found`, 404);
  next(err);
};

module.exports = { AppError, errorHandler, notFoundHandler };