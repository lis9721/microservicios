const { obtenerSql } = require('../config/database');

class RedSocialRepository {
  async listar() {
    const sql = obtenerSql();
    return sql`SELECT id, nombre, url FROM personal_management.red_social ORDER BY nombre, id`;
  }
  async buscarPorId(id) {
    const sql = obtenerSql();
    const [f] = await sql`SELECT id, nombre, url FROM personal_management.red_social WHERE id = ${id}`;
    return f || null;
  }
  async insertar(r) {
    const sql = obtenerSql();
    const [f] = await sql`INSERT INTO personal_management.red_social (nombre, url) VALUES (${r.nombre}, ${r.url}) RETURNING id`;
    return f.id;
  }
  async actualizar(id, r) {
    const sql = obtenerSql();
    const filas = await sql`UPDATE personal_management.red_social SET nombre = ${r.nombre}, url = ${r.url} WHERE id = ${id} RETURNING id`;
    return filas.length === 1;
  }
  // Si tiene perfiles asociados, la FK lanza 23503 "still referenced" -> 409 en el errorHandler
  async eliminar(id) {
    const sql = obtenerSql();
    const filas = await sql`DELETE FROM personal_management.red_social WHERE id = ${id} RETURNING id`;
    return filas.length === 1;
  }
}
module.exports = new RedSocialRepository();
