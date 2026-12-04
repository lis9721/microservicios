// Verifica por sí mismo el JWT (secreto compartido) y responde 401 si falta, es falso o expiró.
const jwt = require('jsonwebtoken');
const environment = require('../config/environment');
const { crearError } = require('../utils/helpers');

function requiereAutenticacion(req, res, next) {
  if (!environment.jwt.secret) return next(new Error('Falta la variable JWT_SECRET'));

  const [esquema, token] = (req.headers.authorization || '').split(' ');
  if (esquema !== 'Bearer' || !token) {
    return next(crearError('Debe iniciar sesión para usar este servicio', 401));
  }
  try {
    req.cuenta = jwt.verify(token, environment.jwt.secret, { algorithms: ['HS256'] });
  } catch {
    return next(crearError('La sesión no es válida o ya expiró', 401));
  }
  next();
}

module.exports = requiereAutenticacion;
