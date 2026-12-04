// Genera, guarda (solo el hash) y envía el código de verificación de correo.
const repo = require('../repositories/cuentaRepository');
const emailService = require('./emailService');
const { codigoNumerico, hashCodigo } = require('../utils/codes');

const MINUTOS_VIGENCIA = 15;

class VerificacionService {
  // Anula los códigos anteriores (el reenvío invalida el previo), crea uno nuevo y lo envía.
  async emitirYEnviar(cuenta) {
    const codigo = codigoNumerico();
    await repo.anularVerificacionesPendientes(cuenta.id);
    await repo.crearVerificacion(cuenta.id, hashCodigo(codigo), MINUTOS_VIGENCIA);
    await emailService.enviarCodigoVerificacion({
      correo: cuenta.correo,
      nombre: cuenta.nombre,
      codigo,
      minutos: MINUTOS_VIGENCIA
    });
  }
}

module.exports = new VerificacionService();
