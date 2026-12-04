const { obtenerSql } = require('../config/database');

class TelefonoRepository {
  async listar() {
    const sql = obtenerSql();
    return sql`SELECT id, numero_telefono, tipo_telefono, usuario_id, activo FROM personal_management.telefono ORDER BY id`;
  }
  async listarPorUsuario(usuarioId) {
    const sql = obtenerSql();
    return sql`SELECT id, numero_telefono, tipo_telefono, usuario_id, activo FROM personal_management.telefono
               WHERE usuario_id = ${usuarioId} ORDER BY id`;
  }
  async listarDeUsuariosActivos() {
    const sql = obtenerSql();
    return sql`SELECT t.id, t.numero_telefono, t.tipo_telefono, t.usuario_id, t.activo
               FROM personal_management.telefono t
               JOIN personal_management.usuario u ON u.id = t.usuario_id AND u.estado = 1
               ORDER BY t.id`;
  }
  async buscarPorId(id) {
    const sql = obtenerSql();
    const [f] = await sql`SELECT id, numero_telefono, tipo_telefono, usuario_id, activo FROM personal_management.telefono WHERE id = ${id}`;
    return f || null;
  }
  async insertar(t) {
    const sql = obtenerSql();
    const [f] = await sql`
      INSERT INTO personal_management.telefono (numero_telefono, tipo_telefono, usuario_id, activo)
      VALUES (${t.numeroTelefono}, ${t.tipoTelefono}, ${t.usuarioId}, ${t.activo}) RETURNING id`;
    return f.id;
  }
  async actualizar(id, t) {
    const sql = obtenerSql();
    const filas = await sql`
      UPDATE personal_management.telefono SET numero_telefono = ${t.numeroTelefono},
        tipo_telefono = ${t.tipoTelefono}, usuario_id = ${t.usuarioId}, activo = ${t.activo}
      WHERE id = ${id} RETURNING id`;
    return filas.length === 1;
  }
  async eliminar(id) {
    const sql = obtenerSql();
    const filas = await sql`DELETE FROM personal_management.telefono WHERE id = ${id} RETURNING id`;
    return filas.length === 1;
  }
}
module.exports = new TelefonoRepository();
