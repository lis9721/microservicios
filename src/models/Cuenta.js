// Clase de dominio con campos privados. Nunca expone contraseña, hash ni códigos.
const { validarCorreo, validarTexto } = require('../utils/validators');

class Cuenta {
  #id = null;
  #correo = null;
  #nombre = null;
  #verificada = false;

  constructor({ id = null, correo, nombre, verificada = false } = {}) {
    if (id != null) this.#id = Number(id);
    this.correo = correo;
    this.nombre = nombre;
    this.#verificada = verificada === true;
  }

  get id() { return this.#id; }
  get correo() { return this.#correo; }
  set correo(valor) { this.#correo = validarCorreo(valor); }
  get nombre() { return this.#nombre; }
  set nombre(valor) { this.#nombre = validarTexto(valor, 'nombre', 100); }
  get verificada() { return this.#verificada; }

  static desdeFila(fila) {
    return new Cuenta({ id: fila.id, correo: fila.correo, nombre: fila.nombre, verificada: fila.verificada });
  }

  toJSON() {
    return { id: this.#id, correo: this.#correo, nombre: this.#nombre, verificada: this.#verificada };
  }
}

module.exports = Cuenta;
