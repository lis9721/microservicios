const { obtenerSql } = require('../config/database');

class PerfilSocialRepository {
  async listar() {
    const sql = obtenerSql();
    return sql`SELECT p.red_social_id, p.usuario_id, p.url_perfil, r.nombre AS nombre_red FROM personal_management.perfil_social p
               JOIN personal_management.red_social r ON r.id = p.red_social_id
               ORDER BY p.usuario_id, p.red_social_id`;
  }
  async listarPorUsuario(usuarioId) {
    const sql = obtenerSql();
    return sql`SELECT p.red_social_id, p.usuario_id, p.url_perfil, r.nombre AS nombre_red FROM personal_management.perfil_social p
               JOIN personal_management.red_social r ON r.id = p.red_social_id
               WHERE p.usuario_id = ${usuarioId} ORDER BY p.red_social_id`;
  }
  async listarDeUsuariosActivos() {
    const sql = obtenerSql();
    return sql`SELECT p.red_social_id, p.usuario_id, p.url_perfil, r.nombre AS nombre_red FROM personal_management.perfil_social p
               JOIN personal_management.red_social r ON r.id = p.red_social_id
               JOIN personal_management.usuario u ON u.id = p.usuario_id AND u.estado = 1
               ORDER BY p.usuario_id, p.red_social_id`;
  }
  async buscar(redSocialId, usuarioId) {
    const sql = obtenerSql();
    const [f] = await sql`SELECT p.red_social_id, p.usuario_id, p.url_perfil, r.nombre AS nombre_red FROM personal_management.perfil_social p
               JOIN personal_management.red_social r ON r.id = p.red_social_id
               WHERE p.red_social_id = ${redSocialId} AND p.usuario_id = ${usuarioId}`;
    return f || null;
  }
  // PK compuesta: una persona no puede tener dos perfiles en la misma red (23505 -> 409)
  async insertar(p) {
    const sql = obtenerSql();
    await sql`INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
              VALUES (${p.redSocialId}, ${p.usuarioId}, ${p.urlPerfil})`;
  }
  async actualizar(redSocialId, usuarioId, urlPerfil) {
    const sql = obtenerSql();
    const filas = await sql`UPDATE personal_management.perfil_social SET url_perfil = ${urlPerfil}
                            WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId} RETURNING usuario_id`;
    return filas.length === 1;
  }
  async eliminar(redSocialId, usuarioId) {
    const sql = obtenerSql();
    const filas = await sql`DELETE FROM personal_management.perfil_social
                            WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId} RETURNING usuario_id`;
    return filas.length === 1;
  }
}
module.exports = new PerfilSocialRepository();
