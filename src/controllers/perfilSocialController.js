const service = require('../services/perfilSocialService');
const { asyncHandler } = require('../utils/helpers');

module.exports = {
  listar: asyncHandler(async (req, res) => res.json(await service.listar())),
  listarPorUsuario: asyncHandler(async (req, res) => res.json(await service.listarPorUsuario(req.params.usuarioId))),
  crear: asyncHandler(async (req, res) => res.status(201).json(await service.crear(req.body || {}))),
  actualizar: asyncHandler(async (req, res) =>
    res.json(await service.actualizar(req.params.redSocialId, req.params.usuarioId, req.body || {}))),
  eliminar: asyncHandler(async (req, res) => {
    await service.eliminar(req.params.redSocialId, req.params.usuarioId);
    res.json({ mensaje: 'Perfil social eliminado' });
  })
};
