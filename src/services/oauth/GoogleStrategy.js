const EstrategiaOAuth = require('./EstrategiaOAuth');
const environment = require('../../config/environment');
const { crearError } = require('../../utils/helpers');

class GoogleStrategy extends EstrategiaOAuth {
  get nombre() { return 'google'; }

  urlAutorizacion(state, redirectUri) {
    const params = new URLSearchParams({
      client_id: environment.google.clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile', // solo lo necesario
      state
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
  }

  async obtenerPerfil(code, redirectUri) {
    const token = await this.pedirJson('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: environment.google.clientId,
        client_secret: environment.google.clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      })
    });
    const datos = await this.pedirJson('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${token.access_token}` }
    });
    return this.adaptar(datos);
  }

  // ADAPTER: formato de Google -> formato común { proveedor, proveedorId, correo, nombre }
  adaptar(datos) {
    if (!datos.email || datos.email_verified !== true) {
      throw crearError('Google no entregó un correo verificado', 400);
    }
    return {
      proveedor: this.nombre,
      proveedorId: String(datos.sub),
      correo: datos.email.toLowerCase(),
      nombre: datos.name || datos.email.split('@')[0]
    };
  }
}

module.exports = GoogleStrategy;
