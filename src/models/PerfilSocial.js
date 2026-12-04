const v = require('../utils/validators');

class PerfilSocial {
  #redSocialId = null; #usuarioId = null; #urlPerfil = null; #nombreRed = null;

  constructor({ redSocialId, usuarioId, urlPerfil, nombreRed = null } = {}) {
    this.redSocialId = redSocialId;
    this.usuarioId = usuarioId;
    this.urlPerfil = urlPerfil;
    this.#nombreRed = nombreRed;
  }

  get redSocialId() { return this.#redSocialId; }
  set redSocialId(x) { this.#redSocialId = v.enteroPositivo(x, 'redSocialId'); }
  get usuarioId() { return this.#usuarioId; }
  set usuarioId(x) { this.#usuarioId = v.enteroPositivo(x, 'usuarioId'); }
  get urlPerfil() { return this.#urlPerfil; }
  set urlPerfil(x) { this.#urlPerfil = v.urlWeb(x, 'urlPerfil', 200); }

  static desdeFila(f) {
    return new PerfilSocial({ redSocialId: f.red_social_id, usuarioId: f.usuario_id, urlPerfil: f.url_perfil, nombreRed: f.nombre_red });
  }

  toJSON() {
    return { redSocialId: this.#redSocialId, usuarioId: this.#usuarioId, urlPerfil: this.#urlPerfil, nombreRed: this.#nombreRed };
  }
}
module.exports = PerfilSocial;
