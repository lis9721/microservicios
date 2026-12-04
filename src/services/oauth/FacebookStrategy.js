const EstrategiaOAuth = require('./EstrategiaOAuth');
const environment = require('../../config/environment');
const { crearError } = require('../../utils/helpers');

const VERSION = 'v21.0';

class FacebookStrategy extends EstrategiaOAuth {
  get nombre() { return 'facebook'; }

  urlAutorizacion(state, redirectUri) {
    const params = new URLSearchParams({
      client_id: environment.facebook.appId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'email,public_profile', // solo lo necesario
      state
    });
    return `https://www.facebook.com/${VERSION}/dialog/oauth?${params}`;
  }

  async obtenerPerfil(code, redirectUri) {
    const params = new URLSearchParams({
      client_id: environment.facebook.appId,
      client_secret: environment.facebook.appSecret,
      redirect_uri: redirectUri,
      code
    });
    const token = await this.pedirJson(`https://graph.facebook.com/${VERSION}/oauth/access_token?${params}`);
    const datos = await this.pedirJson(`https://graph.facebook.com/${VERSION}/me?fields=id,name,email`, {
      headers: { Authorization: `Bearer ${token.access_token}` }
    });
    return this.adaptar(datos);
  }

  // ADAPTER: formato de Facebook -> formato común. Una cuenta de Facebook puede no tener correo.
  adaptar(datos) {
    if (!datos.email) {
      throw crearError(
        'Facebook no entregó un correo electrónico. Use otro método de ingreso o agregue un correo a su cuenta de Facebook',
        400
      );
    }
    return {
      proveedor: this.nombre,
      proveedorId: String(datos.id),
      correo: datos.email.toLowerCase(),
      nombre: datos.name || datos.email.split('@')[0]
    };
  }
}

module.exports = FacebookStrategy;
