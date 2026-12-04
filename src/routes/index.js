const { Router } = require('express');
const c = require('../controllers/authController');
const requiereAutenticacion = require('../middleware/requiereAutenticacion');

const router = Router();

router.post('/auth/registro', c.registro);
router.post('/auth/verificar', c.verificar);
router.post('/auth/reenviar-verificacion', c.reenviar);
router.post('/auth/login', c.login);

router.get('/auth/google', c.iniciarOAuth('google'));
router.get('/auth/google/callback', c.callbackOAuth('google'));
router.get('/auth/facebook', c.iniciarOAuth('facebook'));
router.get('/auth/facebook/callback', c.callbackOAuth('facebook'));

router.post('/auth/oauth/token', c.canjearCodigo);
router.get('/auth/oauth/resultado', c.resultadoOAuth);

router.get('/auth/perfil', requiereAutenticacion, c.perfil);

module.exports = router;
