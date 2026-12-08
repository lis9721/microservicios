// Los controladores solo traducen HTTP <-> services. No contienen SQL.
const authService = require('../services/authService');
const oauthService = require('../services/oauthService');
const environment = require('../config/environment');
const { asyncHandler, registrarError } = require('../utils/helpers');

// Redirige a la app (o a la ruta de prueba) con el código de un solo uso o con un error
function redirigirAApp(res, parametros) {
  const destino = environment.appRedirectUrl;
  if (!destino) return res.status(500).json({ error: 'Falta APP_REDIRECT_URL en la configuración', detalles: [] });
  const url = new URL(destino);
  Object.entries(parametros).forEach(([clave, valor]) => url.searchParams.set(clave, valor));
  return res.redirect(302, url.toString());
}

const registro = asyncHandler(async (req, res) => {
  const resultado = await authService.registrar(req.body || {});
  res.status(201).json({
    mensaje: resultado.correoEnviado
      ? 'Cuenta creada. Revise su correo para verificarla'
      : resultado.aviso,
    correoEnviado: resultado.correoEnviado,
    cuenta: resultado.cuenta
  });
});

const verificar = asyncHandler(async (req, res) => {
  await authService.verificar(req.body || {});
  res.json({ mensaje: 'Correo verificado. Ya puede iniciar sesión' });
});

const reenviar = asyncHandler(async (req, res) => {
  await authService.reenviarVerificacion(req.body || {});
  res.json({ mensaje: 'Si la cuenta existe y está pendiente, se envió un nuevo código' });
});

const login = asyncHandler(async (req, res) => {
  const { token, cuenta } = await authService.login(req.body || {});
  res.json({ token, tipo: 'Bearer', cuenta });
});

const iniciarOAuth = (proveedor) => asyncHandler(async (req, res) => {
  const { code_challenge, code_challenge_method } = req.query;
  res.redirect(302, await oauthService.iniciar(proveedor, { code_challenge, code_challenge_method }));
});

const callbackOAuth = (proveedor) => async (req, res) => {
  try {
    const codigo = await oauthService.completar(proveedor, req.query);
    redirigirAApp(res, { codigo });
  } catch (error) {
    registrarError(`callback ${proveedor}`, error);
    // Cancelación o correo ausente: error claro hacia la app, nunca un JWT
    const mensaje = error.statusCode && error.statusCode < 500 ? error.message : 'No fue posible completar el ingreso';
    if (!environment.appRedirectUrl) return res.status(error.statusCode || 500).json({ error: mensaje, detalles: [] });
    redirigirAApp(res, { error: mensaje });
  }
};

const canjearCodigo = asyncHandler(async (req, res) => {
  const { codigo, code_verifier } = req.body || {};
  const { token, cuenta } = await oauthService.canjearCodigo(codigo, code_verifier);
  res.json({ token, tipo: 'Bearer', cuenta });
});

// Ruta de prueba: muestra el código recibido (sin la app)
const resultadoOAuth = (req, res) => {
  const { codigo, error } = req.query;
  if (error) return res.status(400).json({ error: String(error), detalles: [] });
  if (!codigo) return res.status(400).json({ error: 'No se recibió ningún código', detalles: [] });
  res.json({
    mensaje: 'Ingreso correcto. Cambie este código por el token en POST /api/auth/oauth/token',
    codigo: String(codigo)
  });
};

const perfil = asyncHandler(async (req, res) => {
  res.json({ cuenta: await authService.perfil(req.cuenta.sub) });
});

module.exports = { registro, verificar, reenviar, login, iniciarOAuth, callbackOAuth, canjearCodigo, resultadoOAuth, perfil };
