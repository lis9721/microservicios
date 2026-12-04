const repo = require('../repositories/perfilSocialRepository');
const usuarioRepo = require('../repositories/usuarioRepository');
const PerfilSocial = require('../models/PerfilSocial');
const { enteroPositivo, urlWeb } = require('../utils/validators');
const { crearError } = require('../utils/helpers');

const noExiste = () => crearError('Perfil social no encontrado', 404);
const personaNoActiva = () => crearError('La persona indicada no existe o fue eliminada', 400);

class PerfilSocialService {
  async listar() { return (await repo.listar()).map(PerfilSocial.desdeFila); }

  async listarPorUsuario(usuarioId) {
    return (await repo.listarPorUsuario(enteroPositivo(usuarioId, 'usuarioId'))).map(PerfilSocial.desdeFila);
  }

  async crear(datos) {
    const perfil = new PerfilSocial(datos);
    if (!(await usuarioRepo.existeActivo(perfil.usuarioId))) throw personaNoActiva();
    await repo.insertar(perfil); // duplicado -> 23505 -> 409; red inexistente -> 23503 -> 400
    return PerfilSocial.desdeFila(await repo.buscar(perfil.redSocialId, perfil.usuarioId));
  }

  async actualizar(redCrudo, usuarioCrudo, datos) {
    const redSocialId = enteroPositivo(redCrudo, 'redSocialId');
    const usuarioId = enteroPositivo(usuarioCrudo, 'usuarioId');
    const urlPerfil = urlWeb((datos || {}).urlPerfil, 'urlPerfil', 200);
    if (!(await repo.actualizar(redSocialId, usuarioId, urlPerfil))) throw noExiste();
    return PerfilSocial.desdeFila(await repo.buscar(redSocialId, usuarioId));
  }

  async eliminar(redCrudo, usuarioCrudo) {
    const ok = await repo.eliminar(enteroPositivo(redCrudo, 'redSocialId'), enteroPositivo(usuarioCrudo, 'usuarioId'));
    if (!ok) throw noExiste();
  }
}
module.exports = new PerfilSocialService();
