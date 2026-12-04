// PATRÓN REPOSITORY: SQL de personal_management.usuario. Consultas siempre con parámetros.
const { obtenerSql } = require('../config/database');

class UsuarioRepository {
  async listarActivos() {
    const sql = obtenerSql();
    return sql`SELECT id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
                         fecha_nacimiento::text AS fecha_nacimiento, ciudad_domicilio, estado FROM personal_management.usuario WHERE estado = 1 ORDER BY id DESC`;
  }

  // Para el reporte: activas ordenadas de forma estable
  async listarActivosOrdenados() {
    const sql = obtenerSql();
    return sql`SELECT id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
                         fecha_nacimiento::text AS fecha_nacimiento, ciudad_domicilio, estado FROM personal_management.usuario
               WHERE estado = 1 ORDER BY primer_apellido, primer_nombre, id`;
  }

  // Solo existe (FK) vs. está activa son cosas distintas: se usa antes de crear teléfonos o perfiles
  async existeActivo(id) {
    const sql = obtenerSql();
    const [fila] = await sql`SELECT 1 FROM personal_management.usuario WHERE id = ${id} AND estado = 1`;
    return !!fila;
  }

  async buscarPorId(id) {
    const sql = obtenerSql();
    const [fila] = await sql`SELECT id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
                         fecha_nacimiento::text AS fecha_nacimiento, ciudad_domicilio, estado FROM personal_management.usuario WHERE id = ${id}`;
    return fila || null;
  }

  async insertar(u) {
    const sql = obtenerSql();
    const [fila] = await sql`
      INSERT INTO personal_management.usuario
        (primer_nombre, segundo_nombre, primer_apellido, segundo_apellido, fecha_nacimiento, edad, ciudad_domicilio, estado)
      VALUES (${u.primerNombre}, ${u.segundoNombre}, ${u.primerApellido}, ${u.segundoApellido},
              ${u.fechaNacimiento}, ${u.edad}, ${u.ciudadDomicilio}, 1)
      RETURNING id`;
    return fila.id;
  }

  // El estado solo cambia con el borrado lógico
  async actualizar(id, u) {
    const sql = obtenerSql();
    const filas = await sql`
      UPDATE personal_management.usuario SET
        primer_nombre = ${u.primerNombre}, segundo_nombre = ${u.segundoNombre},
        primer_apellido = ${u.primerApellido}, segundo_apellido = ${u.segundoApellido},
        fecha_nacimiento = ${u.fechaNacimiento}, edad = ${u.edad}, ciudad_domicilio = ${u.ciudadDomicilio}
      WHERE id = ${id} AND estado = 1 RETURNING id`;
    return filas.length === 1;
  }

  async desactivar(id) {
    const sql = obtenerSql();
    const filas = await sql`UPDATE personal_management.usuario SET estado = 0 WHERE id = ${id} AND estado = 1 RETURNING id`;
    return filas.length === 1;
  }
}
module.exports = new UsuarioRepository();
