// PATRÓN FACTORY METHOD: crea la estrategia según el proveedor pedido en la ruta.
const GoogleStrategy = require('../services/oauth/GoogleStrategy');
const FacebookStrategy = require('../services/oauth/FacebookStrategy');
const { crearError } = require('../utils/helpers');

const CREADORES = Object.freeze({
  google: () => new GoogleStrategy(),
  facebook: () => new FacebookStrategy()
});

class EstrategiaFactory {
  static crear(proveedor) {
    const crear = CREADORES[proveedor];
    if (!crear) throw crearError('Proveedor de ingreso no soportado', 404);
    return crear();
  }
}

module.exports = EstrategiaFactory;
