const v = require('../utils/validators');

class Telefono {
  #id = null; #numeroTelefono = null; #tipoTelefono = null; #usuarioId = null; #activo = 1;

  constructor({ id, numeroTelefono, tipoTelefono, usuarioId, activo } = {}) {
    if (id != null) this.id = id;
    this.numeroTelefono = numeroTelefono;
    this.tipoTelefono = tipoTelefono;
    this.usuarioId = usuarioId;
    this.activo = activo;
  }

  get id() { return this.#id; }
  set id(x) { this.#id = v.enteroPositivo(x, 'id'); }
  get numeroTelefono() { return this.#numeroTelefono; }
  set numeroTelefono(x) { this.#numeroTelefono = v.numeroTelefono(x, 'numeroTelefono'); }
  get tipoTelefono() { return this.#tipoTelefono; }
  set tipoTelefono(x) { this.#tipoTelefono = v.tipoTelefono(x, 'tipoTelefono'); }
  get usuarioId() { return this.#usuarioId; }
  set usuarioId(x) { this.#usuarioId = v.enteroPositivo(x, 'usuarioId'); }
  get activo() { return this.#activo; }
  set activo(x) { this.#activo = v.indicadorActivo(x, 'activo'); }

  static desdeFila(f) {
    return new Telefono({ id: f.id, numeroTelefono: f.numero_telefono, tipoTelefono: f.tipo_telefono, usuarioId: f.usuario_id, activo: f.activo });
  }

  toJSON() {
    return { id: this.#id, numeroTelefono: this.#numeroTelefono, tipoTelefono: this.#tipoTelefono, usuarioId: this.#usuarioId, activo: this.#activo };
  }
}
module.exports = Telefono;
