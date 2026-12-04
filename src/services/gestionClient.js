// Cliente HTTP de srv-gestion. Reportes NO toca la base de datos: pide los datos por HTTPS
// reenviando el token del usuario.
const environment = require('../config/environment');
const { crearError } = require('../utils/helpers');
const { conReintentos, conTiempos } = require('../patterns/decoradores');

async function pedirPersonas(token) {
  if (!environment.gestion.url) throw crearError('Falta configurar GESTION_URL', 503);

  let respuesta;
  try {
    respuesta = await fetch(`${environment.gestion.url}/api/usuarios/detalle`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(environment.gestion.timeoutMs)
    });
  } catch (error) {
    // Caída, DNS o tiempo agotado: el servicio del que dependemos no responde
    console.error('[gestionClient] sin respuesta:', error.message);
    throw crearError('El servicio de gestión de personal no responde. Intente de nuevo en un momento', 503);
  }

  if (respuesta.status === 401) throw crearError('La sesión no es válida o ya expiró', 401);
  if (!respuesta.ok) {
    console.error('[gestionClient] respuesta inesperada:', respuesta.status);
    throw crearError('El servicio de gestión de personal respondió con un error', 502);
  }
  try {
    const personas = await respuesta.json();
    if (!Array.isArray(personas)) throw new Error('formato inesperado');
    return personas;
  } catch (error) {
    console.error('[gestionClient] cuerpo inválido:', error.message);
    throw crearError('El servicio de gestión de personal entregó datos no válidos', 502);
  }
}

// DECORATOR: tiempos (por fuera) + reintentos (por dentro)
const obtenerPersonas = conTiempos(
  conReintentos(pedirPersonas, { intentos: environment.gestion.reintentos, esperaMs: 1500 }),
  'srv-gestion /api/usuarios/detalle'
);

module.exports = { obtenerPersonas };
