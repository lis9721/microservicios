// Persona registrada. Campos privados; cada setter valida. La edad se CALCULA y el estado
// de control no se toma de lo que envíe el cliente.
const v = require('../utils/validators');

class Usuario {
  #id = null; #primerNombre = null; #segundoNombre = null; #primerApellido = null;
  #segundoApellido = null; #fechaNacimiento = null; #ciudadDomicilio = null; #estado = 1;
  #telefonos = []; #perfilesSociales = [];

  constructor({ id, primerNombre, segundoNombre, primerApellido, segundoApellido, fechaNacimiento, ciudadDomicilio, estado } = {}) {
    if (id != null) this.id = id;
    this.primerNombre = primerNombre;
    this.segundoNombre = segundoNombre;
    this.primerApellido = primerApellido;
    this.segundoApellido = segundoApellido;
    this.fechaNacimiento = fechaNacimiento;
    this.ciudadDomicilio = ciudadDomicilio;
    if (estado != null) this.#estado = estado === 0 ? 0 : 1; // solo desde la BD
  }

  get id() { return this.#id; }
  set id(x) { this.#id = v.enteroPositivo(x, 'id'); }
  get primerNombre() { return this.#primerNombre; }
  set primerNombre(x) { this.#primerNombre = v.textoRequerido(x, 'primerNombre', 45); }
  get segundoNombre() { return this.#segundoNombre; }
  set segundoNombre(x) { this.#segundoNombre = v.textoOpcional(x, 'segundoNombre', 45); }
  get primerApellido() { return this.#primerApellido; }
  set primerApellido(x) { this.#primerApellido = v.textoRequerido(x, 'primerApellido', 45); }
  get segundoApellido() { return this.#segundoApellido; }
  set segundoApellido(x) { this.#segundoApellido = v.textoOpcional(x, 'segundoApellido', 45); }
  get fechaNacimiento() { return this.#fechaNacimiento; }
  set fechaNacimiento(x) { this.#fechaNacimiento = v.fechaNoFutura(x, 'fechaNacimiento'); }
  get ciudadDomicilio() { return this.#ciudadDomicilio; }
  set ciudadDomicilio(x) { this.#ciudadDomicilio = v.textoRequerido(x, 'ciudadDomicilio', 80); }
  get estado() { return this.#estado; }
  get edad() { return v.calcularEdad(this.#fechaNacimiento); }

  get nombreCompleto() {
    return [this.#primerNombre, this.#segundoNombre, this.#primerApellido, this.#segundoApellido].filter(Boolean).join(' ');
  }

  agregarTelefono(t) { this.#telefonos.push(t); }
  agregarPerfilSocial(p) { this.#perfilesSociales.push(p); }

  static desdeFila(f) {
    return new Usuario({
      id: f.id, primerNombre: f.primer_nombre, segundoNombre: f.segundo_nombre,
      primerApellido: f.primer_apellido, segundoApellido: f.segundo_apellido,
      fechaNacimiento: f.fecha_nacimiento, ciudadDomicilio: f.ciudad_domicilio, estado: f.estado
    });
  }

  toJSON() {
    return {
      id: this.#id, primerNombre: this.#primerNombre, segundoNombre: this.#segundoNombre,
      primerApellido: this.#primerApellido, segundoApellido: this.#segundoApellido,
      nombreCompleto: this.nombreCompleto, fechaNacimiento: this.#fechaNacimiento, edad: this.edad,
      ciudadDomicilio: this.#ciudadDomicilio, estado: this.#estado,
      telefonos: this.#telefonos.map((t) => t.toJSON()),
      perfilesSociales: this.#perfilesSociales.map((p) => p.toJSON())
    };
  }
}
module.exports = Usuario;
