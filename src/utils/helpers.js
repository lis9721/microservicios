// Error de negocio con código HTTP. El errorHandler lo traduce a la respuesta.
class AppError extends Error {
  constructor(mensaje, statusCode = 500, detalles = []) {
    super(mensaje);
    this.statusCode = statusCode;
    this.detalles = detalles;
  }
}

const crearError = (mensaje, statusCode, detalles) => new AppError(mensaje, statusCode, detalles);

// Registra el detalle SOLO en el servidor
function registrarError(origen, error) {
  console.error(`[${origen}] ${error.message}`);
}

// Express 4 no captura los errores de funciones async: este envoltorio los pasa a next()
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { AppError, crearError, registrarError, asyncHandler };
