const express = require('express');
const cors = require('cors');
const environment = require('./environment');
const rutas = require('../routes');
const errorHandler = require('../middleware/errorHandler');

const app = express();

const origenes = environment.corsOrigin === '*' ? '*' : environment.corsOrigin.split(',').map((o) => o.trim());
app.use(cors({ origin: origenes })); // sesión por Authorization: Bearer, sin cookies
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  res.json({ mensaje: 'Servicio de gestión de personal activo', servicio: 'srv-gestion' });
});

app.use('/api', rutas);

app.use((req, res) => res.status(404).json({ error: 'Recurso no encontrado', detalles: [] }));
app.use(errorHandler);

module.exports = app;
