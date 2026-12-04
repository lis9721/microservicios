// PATRÓN STRATEGY: contrato común de los proveedores OAuth 2.0. OAuthService trabaja
// contra esta interfaz y no sabe si habla con Google o con Facebook.
const { crearError } = require('../../utils/helpers');

class EstrategiaOAuth {
  get nombre() { throw new Error('No implementado'); }
  urlAutorizacion(/* state, redirectUri */) { throw new Error('No implementado'); }
  async obtenerPerfil(/* code, redirectUri */) { throw new Error('No implementado'); }

  // Llamada HTTP con tiempo límite; cualquier falla del proveedor se traduce a 502
  async pedirJson(url, opciones = {}) {
    try {
      const respuesta = await fetch(url, { ...opciones, signal: AbortSignal.timeout(15000) });
      const cuerpo = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) {
        console.error(`[${this.nombre}] respuesta ${respuesta.status}:`, cuerpo?.error?.message || cuerpo?.error || '');
        throw crearError(`${this.nombre} rechazó la solicitud de autorización`, 502);
      }
      return cuerpo;
    } catch (error) {
      if (error.statusCode) throw error;
      console.error(`[${this.nombre}] error de red:`, error.message);
      throw crearError(`No fue posible comunicarse con ${this.nombre}`, 502);
    }
  }
}

module.exports = EstrategiaOAuth;
