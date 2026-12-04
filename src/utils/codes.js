// Códigos aleatorios de un solo uso. En la base de datos solo se guarda su hash (HMAC).
const crypto = require('crypto');
const environment = require('../config/environment');

const codigoNumerico = () => String(crypto.randomInt(0, 1000000)).padStart(6, '0');
const tokenAleatorio = (bytes = 32) => crypto.randomBytes(bytes).toString('hex');

function hashCodigo(valor) {
  return crypto.createHmac('sha256', environment.jwt.secret).update(String(valor)).digest('hex');
}

function iguales(hashA, hashB) {
  const a = Buffer.from(hashA, 'hex');
  const b = Buffer.from(hashB, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { codigoNumerico, tokenAleatorio, hashCodigo, iguales };
