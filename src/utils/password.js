// Hash de contraseñas con crypto.scrypt y sal aleatoria. Formato guardado: "scrypt:sal:hash".
const crypto = require('crypto');
const { promisify } = require('util');

const scrypt = promisify(crypto.scrypt);
const LONGITUD = 64;

async function generarHash(password) {
  const sal = crypto.randomBytes(16).toString('hex');
  const derivado = await scrypt(password, sal, LONGITUD);
  return `scrypt:${sal}:${derivado.toString('hex')}`;
}

async function verificarPassword(password, almacenado) {
  const [algoritmo, sal, hash] = String(almacenado || '').split(':');
  if (algoritmo !== 'scrypt' || !sal || !hash) return false;
  const esperado = Buffer.from(hash, 'hex');
  const calculado = await scrypt(password, sal, LONGITUD);
  return esperado.length === calculado.length && crypto.timingSafeEqual(esperado, calculado);
}

module.exports = { generarHash, verificarPassword };
