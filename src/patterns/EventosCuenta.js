// PATRÓN OBSERVER (implementación propia, sin EventEmitter): el registro de una cuenta
// "notifica" a quien esté suscrito (hoy, el envío del correo de verificación) sin que
// AuthService conozca a EmailJS. notificar() devuelve el resultado de cada observador,
// así el registro puede informar si el correo no salió, sin detenerse.
class EventosCuenta {
  #observadores = new Map();

  suscribir(evento, observador) {
    const lista = this.#observadores.get(evento) || [];
    lista.push(observador);
    this.#observadores.set(evento, lista);
  }

  async notificar(evento, datos) {
    const lista = this.#observadores.get(evento) || [];
    const resultados = await Promise.allSettled(lista.map((observador) => observador(datos)));
    return resultados.map((r) => (r.status === 'fulfilled'
      ? { ok: true }
      : { ok: false, error: r.reason }));
  }
}

module.exports = new EventosCuenta();
