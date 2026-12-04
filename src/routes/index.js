const { Router } = require('express');
const requiereAutenticacion = require('../middleware/requiereAutenticacion');
const usuarios = require('../controllers/usuarioController');
const telefonos = require('../controllers/telefonoController');
const redes = require('../controllers/redSocialController');
const perfiles = require('../controllers/perfilSocialController');

const router = Router();

// Todas las rutas exigen un token válido (da igual si vino de correo, Google o Facebook)
router.use(requiereAutenticacion);

router.get('/usuarios', usuarios.listar);
router.get('/usuarios/detalle', usuarios.listarDetalle); // antes de /:id. Lo consume el reporte
router.get('/usuarios/:id', usuarios.obtener);
router.post('/usuarios', usuarios.crear);
router.put('/usuarios/:id', usuarios.actualizar);
router.delete('/usuarios/:id', usuarios.eliminar);

router.get('/telefonos', telefonos.listar);
router.get('/telefonos/usuario/:usuarioId', telefonos.listarPorUsuario);
router.post('/telefonos', telefonos.crear);
router.put('/telefonos/:id', telefonos.actualizar);
router.delete('/telefonos/:id', telefonos.eliminar);

router.get('/redes-sociales', redes.listar);
router.post('/redes-sociales', redes.crear);
router.put('/redes-sociales/:id', redes.actualizar);
router.delete('/redes-sociales/:id', redes.eliminar);

router.get('/perfiles-sociales', perfiles.listar);
router.get('/perfiles-sociales/usuario/:usuarioId', perfiles.listarPorUsuario);
router.post('/perfiles-sociales', perfiles.crear);
router.put('/perfiles-sociales/:redSocialId/:usuarioId', perfiles.actualizar);
router.delete('/perfiles-sociales/:redSocialId/:usuarioId', perfiles.eliminar);

module.exports = router;
