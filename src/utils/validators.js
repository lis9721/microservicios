// Validaciones de entrada (numeral 8.3). Lanzan 400 indicando el campo que falla.
const { crearError } = require('./helpers');

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function detalle(campo, mensaje) {
  return crearError(`Dato inválido: ${campo}`, 400, [{ campo, mensaje }]);
}

function validarCorreo(valor) {
  const correo = String(valor ?? '').trim().toLowerCase();
  if (!correo || correo.length > 120 || !REGEX_CORREO.test(correo)) {
    throw detalle('correo', 'Debe ser un correo electrónico válido (máximo 120 caracteres)');
  }
  return correo;
}

function validarPassword(valor) {
  const password = String(valor ?? '');
  const ok = password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password);
  if (!ok || password.length > 100) {
    throw detalle('password', 'Mínimo 8 caracteres, con mayúscula, minúscula y número (máximo 100)');
  }
  return password;
}

function validarTexto(valor, campo, max = 100) {
  const texto = String(valor ?? '').trim().replace(/\s+/g, ' ');
  if (!texto || texto.length > max) {
    throw detalle(campo, `Es obligatorio y no puede superar ${max} caracteres`);
  }
  return texto;
}

function validarCodigo(valor) {
  const codigo = String(valor ?? '').trim();
  if (!/^\d{6}$/.test(codigo)) {
    throw detalle('codigo', 'Debe ser un código de 6 dígitos');
  }
  return codigo;
}

module.exports = { validarCorreo, validarPassword, validarTexto, validarCodigo };
