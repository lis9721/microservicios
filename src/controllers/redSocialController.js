const service = require('../services/redSocialService');
const { asyncHandler } = require('../utils/helpers');

module.exports = {
  listar: asyncHandler(async (req, res) => res.json(await service.listar())),
  crear: asyncHandler(async (req, res) => res.status(201).json(await service.crear(req.body || {}))),
  actualizar: asyncHandler(async (req, res) => res.json(await service.actualizar(req.params.id, req.body || {}))),
  eliminar: asyncHandler(async (req, res) => {
    await service.eliminar(req.params.id);
    res.json({ mensaje: 'Red social eliminada' });
  })
};
