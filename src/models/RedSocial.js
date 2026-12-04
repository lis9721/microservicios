const v = require('../utils/validators');

class RedSocial {
  #id = null; #nombre = null; #url = null;

  constructor({ id, nombre, url } = {}) {
    if (id != null) this.id = id;
    this.nombre = nombre;
    this.url = url;
  }

  get id() { return this.#id; }
  set id(x) { this.#id = v.enteroPositivo(x, 'id'); }
  get nombre() { return this.#nombre; }
  set nombre(x) { this.#nombre = v.textoRequerido(x, 'nombre', 45); }
  get url() { return this.#url; }
  set url(x) { this.#url = v.urlWeb(x, 'url', 200); }

  static desdeFila(f) { return new RedSocial({ id: f.id, nombre: f.nombre, url: f.url }); }
  toJSON() { return { id: this.#id, nombre: this.#nombre, url: this.#url }; }
}
module.exports = RedSocial;
