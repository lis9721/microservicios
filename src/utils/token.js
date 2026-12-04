// Los tres métodos de ingreso entregan el mismo JWT: sub (id de la cuenta), correo y vencimiento.
const jwt = require('jsonwebtoken');
const environment = require('../config/environment');

function firmarToken(cuenta) {
  return jwt.sign({ correo: cuenta.correo }, environment.jwt.secret, {
    algorithm: 'HS256',
    subject: String(cuenta.id),
    expiresIn: environment.jwt.expiresIn
  });
}

module.exports = { firmarToken };
