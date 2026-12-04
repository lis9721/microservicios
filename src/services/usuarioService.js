// Reglas de negocio de las personas. Los datos externos pasan por el modelo (que valida)
// antes de llegar al repositorio.
const repo = require('../repositories/usuarioRepository');
const telefonoRepo = require('../repositories/telefonoRepository');
const perfilRepo = require('../repositories/perfilSocialRepository');
const Usuario = require('../models/Usuario');
const Telefono = require('../models/Telefono');
const PerfilSocial = require('../models/PerfilSocial');
const { enteroPositivo } = require('../utils/validators');
const { crearError, registrarError } = require('../utils/helpers');

const noExiste = () => crearError('Persona no encontrada', 404);

class UsuarioService {
  async listar() {
    return (await repo.listarActivos()).map(Usuario.desdeFila);
  }

  async obtenerDetalle(idCrudo) {
    const id = enteroPositivo(idCrudo, 'id');
    const fila = await repo.buscarPorId(id);
    if (!fila || fila.estado !== 1) throw noExiste();

    const usuario = Usuario.desdeFila(fila);
    (await telefonoRepo.listarPorUsuario(id)).forEach((t) => usuario.agregarTelefono(Telefono.desdeFila(t)));
    (await perfilRepo.listarPorUsuario(id)).forEach((p) => usuario.agregarPerfilSocial(PerfilSocial.desdeFila(p)));
    return usuario;
  }

  // Todas las personas activas con teléfonos y perfiles (3 consultas, sin N+1). Lo usa el reporte.
  async listarDetalle() {
    const [usuarios, telefonos, perfiles] = await Promise.all([
      repo.listarActivosOrdenados(),
      telefonoRepo.listarDeUsuariosActivos(),
      perfilRepo.listarDeUsuariosActivos()
    ]);
    const porId = new Map();
    const resultado = usuarios.map((fila) => {
      const u = Usuario.desdeFila(fila);
      porId.set(u.id, u);
      return u;
    });
    telefonos.forEach((t) => porId.get(t.usuario_id)?.agregarTelefono(Telefono.desdeFila(t)));
    perfiles.forEach((p) => porId.get(p.usuario_id)?.agregarPerfilSocial(PerfilSocial.desdeFila(p)));
    return resultado;
  }

  async crear(datos) {
    try {
      const usuario = new Usuario(datos); // estado y edad no se toman del cliente
      const id = await repo.insertar(usuario);
      return this.obtenerDetalle(id);
    } catch (error) {
      registrarError('UsuarioService.crear', error);
      throw error;
    }
  }

  async actualizar(idCrudo, datos) {
    try {
      const id = enteroPositivo(idCrudo, 'id');
      const usuario = new Usuario(datos);
      if (!(await repo.actualizar(id, usuario))) throw noExiste();
      return this.obtenerDetalle(id);
    } catch (error) {
      registrarError('UsuarioService.actualizar', error);
      throw error;
    }
  }

  // Borrado lógico: estado = 0
  async eliminar(idCrudo) {
    const id = enteroPositivo(idCrudo, 'id');
    if (!(await repo.desactivar(id))) throw noExiste();
  }
}
module.exports = new UsuarioService();
