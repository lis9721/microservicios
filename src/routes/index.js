const { Router } = require('express');
const requiereAutenticacion = require('../middleware/requiereAutenticacion');
const reportes = require('../controllers/reporteController');

const router = Router();
router.get('/reportes/personas', requiereAutenticacion, reportes.personas);
module.exports = router;
