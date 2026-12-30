class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function notFound(req, res, next) {
  next(new HttpError(404, 'Ruta no encontrada'));
}

function errorHandler(error, req, res, next) {
  const status = error.status || 500;
  res.status(status).json({
    error: status === 500 ? 'Error interno del servidor' : error.message
  });
}

module.exports = { HttpError, notFound, errorHandler };
