const repo = require('../repositories/redSocialRepository');
const RedSocial = require('../models/RedSocial');
const { enteroPositivo } = require('../utils/validators');
const { crearError } = require('../utils/helpers');

const noExiste = () => crearError('Red social no encontrada', 404);

class RedSocialService {
  async listar() { return (await repo.listar()).map(RedSocial.desdeFila); }

  async crear(datos) {
    const id = await repo.insertar(new RedSocial(datos));
    return RedSocial.desdeFila(await repo.buscarPorId(id));
  }

  async actualizar(idCrudo, datos) {
    const id = enteroPositivo(idCrudo, 'id');
    if (!(await repo.actualizar(id, new RedSocial(datos)))) throw noExiste();
    return RedSocial.desdeFila(await repo.buscarPorId(id));
  }

  // 409 si tiene perfiles asociados (lo detecta la llave foránea)
  async eliminar(idCrudo) {
    if (!(await repo.eliminar(enteroPositivo(idCrudo, 'id')))) throw noExiste();
  }
}
module.exports = new RedSocialService();
