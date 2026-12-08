// 404 handler for unknown routes + global error handler (registered last).
const notFound = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  let status = 500;
  let message = 'Something went wrong on the server.';

  // Mongoose validation error -> 400
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map(e => e.message).join(' ');
  }
  // Duplicate key -> 409
  else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `Duplicate value for ${field}. It already exists.`;
  }
  // Invalid ObjectId -> 400
  else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path}: not a valid identifier.`;
  }
  // Explicitly thrown errors with a status
  else if (err.status) {
    status = err.status;
    message = err.message;
  }

  // Never expose stack traces or internals
  if (process.env.NODE_ENV !== 'production') {
    console.error('[ERROR]', err.message);
  }

  res.status(status).json({ success: false, message });
};

module.exports = { notFound, errorHandler };
