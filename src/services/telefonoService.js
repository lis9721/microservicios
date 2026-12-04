const repo = require('../repositories/telefonoRepository');
const usuarioRepo = require('../repositories/usuarioRepository');
const Telefono = require('../models/Telefono');
const { enteroPositivo } = require('../utils/validators');
const { crearError } = require('../utils/helpers');

const noExiste = () => crearError('Teléfono no encontrado', 404);
const personaNoActiva = () => crearError('La persona indicada no existe o fue eliminada', 400);

class TelefonoService {
  async listar() { return (await repo.listar()).map(Telefono.desdeFila); }

  async listarPorUsuario(usuarioId) {
    return (await repo.listarPorUsuario(enteroPositivo(usuarioId, 'usuarioId'))).map(Telefono.desdeFila);
  }

  async crear(datos) {
    const telefono = new Telefono(datos);
    if (!(await usuarioRepo.existeActivo(telefono.usuarioId))) throw personaNoActiva();
    const id = await repo.insertar(telefono); // FK inexistente -> 23503 -> 400
    return Telefono.desdeFila(await repo.buscarPorId(id));
  }

  async actualizar(idCrudo, datos) {
    const id = enteroPositivo(idCrudo, 'id');
    if (!(await repo.actualizar(id, new Telefono(datos)))) throw noExiste();
    return Telefono.desdeFila(await repo.buscarPorId(id));
  }

  async eliminar(idCrudo) {
    if (!(await repo.eliminar(enteroPositivo(idCrudo, 'id')))) throw noExiste();
  }
}
module.exports = new TelefonoService();
