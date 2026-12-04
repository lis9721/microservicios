// PATRÓN FACTORY METHOD: crea el generador según el tipo de reporte pedido.
// Hoy existe "personas"; añadir otro reporte es registrar otra clase aquí.
const PersonasPdfGenerator = require('../services/reportes/PersonasPdfGenerator');
const { crearError } = require('../utils/helpers');

const CREADORES = Object.freeze({ personas: () => new PersonasPdfGenerator() });

class GeneradorFactory {
  static crear(tipo) {
    const crear = CREADORES[tipo];
    if (!crear) throw crearError('Tipo de reporte no soportado', 404);
    return crear();
  }
}
module.exports = GeneradorFactory;
