// Envío del correo de verificación con EmailJS, SIEMPRE desde el backend
// (si lo enviara la app, el código quedaría expuesto).
const emailjs = require('@emailjs/nodejs');
const environment = require('../config/environment');
const { crearError } = require('../utils/helpers');

class EmailService {
  async enviarCodigoVerificacion({ correo, nombre, codigo, minutos }) {
    const { serviceId, templateId, publicKey, privateKey } = environment.emailjs;
    if (!serviceId || !templateId || !publicKey || !privateKey) {
      throw crearError('El servicio de correo no está configurado', 502);
    }
    try {
      // Variables de la plantilla: {{to_email}} (To Email), {{nombre}}, {{codigo}}, {{minutos}}
      await emailjs.send(
        serviceId,
        templateId,
        { to_email: correo, nombre, codigo, minutos },
        { publicKey, privateKey }
      );
    } catch (error) {
      // El detalle de EmailJS solo se registra en el servidor
      console.error('[EmailService] Falló el envío:', error?.status || '', error?.text || error?.message);
      throw crearError('No se pudo enviar el correo de verificación', 502);
    }
  }
}

module.exports = new EmailService();
