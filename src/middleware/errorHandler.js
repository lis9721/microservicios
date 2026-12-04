// Manejador central: traduce errores a códigos HTTP con el formato { error, detalles }.
// El cliente nunca recibe trazas, SQL ni datos internos; el detalle queda en el log.
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  console.error('Error capturado:', err.message);

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido', detalles: [] });
  }

  if (err.statusCode) {
    return res.status(err.statusCode).json({ error: err.message, detalles: err.detalles || [] });
  }
  switch (err.code) {
    case '23505': // llave duplicada
      return res.status(409).json({ error: 'El registro ya existe', detalles: [] });
    case '23503': // llave foránea: el texto de detalle distingue borrar de insertar/actualizar
      if (String(err.detail || '').includes('is still referenced')) {
        return res.status(409).json({ error: 'No se puede eliminar: el registro está relacionado con otros datos', detalles: [] });
      }
      return res.status(400).json({ error: 'La referencia indicada no existe', detalles: [] });
    default:
      return res.status(500).json({ error: 'Error interno del servidor', detalles: [] });
  }
}

module.exports = errorHandler;
