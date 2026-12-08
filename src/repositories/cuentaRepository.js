// PATRÓN REPOSITORY: todo el SQL del servicio vive aquí. Los controladores y services no lo ven.
// Todas las consultas usan parámetros (plantillas de `postgres`): nunca se concatenan valores.
const { obtenerSql } = require('../config/database');

class CuentaRepository {
  async buscarPorCorreo(correo) {
    const sql = obtenerSql();
    const [fila] = await sql`
      SELECT id, correo, nombre, password_hash, verificada
      FROM authentication.cuenta WHERE correo = ${correo}`;
    return fila || null;
  }

  async buscarPorId(id) {
    const sql = obtenerSql();
    const [fila] = await sql`
      SELECT id, correo, nombre, verificada FROM authentication.cuenta WHERE id = ${id}`;
    return fila || null;
  }

  async crear({ correo, nombre, passwordHash, verificada }) {
    const sql = obtenerSql();
    const [fila] = await sql`
      INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificada)
      VALUES (${correo}, ${nombre}, ${passwordHash}, ${verificada})
      RETURNING id, correo, nombre, verificada`;
    return fila;
  }

  // Vincula una cuenta existente a un proveedor: queda verificada y sin contraseña propia
  // si no lo estaba (así nadie se apropia de un correo ajeno registrado con clave).
  async marcarVerificada(id) {
    const sql = obtenerSql();
    await sql`UPDATE authentication.cuenta SET verificada = true WHERE id = ${id}`;
  }

  async anularPassword(id) {
    const sql = obtenerSql();
    await sql`UPDATE authentication.cuenta SET password_hash = NULL WHERE id = ${id}`;
  }

  // ---- Identidades de proveedores (Google / Facebook)
  async buscarCuentaPorIdentidad(proveedor, proveedorId) {
    const sql = obtenerSql();
    const [fila] = await sql`
      SELECT c.id, c.correo, c.nombre, c.verificada
      FROM authentication.identidad_proveedor i
      JOIN authentication.cuenta c ON c.id = i.cuenta_id
      WHERE i.proveedor = ${proveedor} AND i.proveedor_id = ${proveedorId}`;
    return fila || null;
  }

  async vincularIdentidad(cuentaId, proveedor, proveedorId) {
    const sql = obtenerSql();
    await sql`
      INSERT INTO authentication.identidad_proveedor (cuenta_id, proveedor, proveedor_id)
      VALUES (${cuentaId}, ${proveedor}, ${proveedorId})
      ON CONFLICT (proveedor, proveedor_id) DO NOTHING`;
  }

  // ---- Verificación de correo
  async anularVerificacionesPendientes(cuentaId) {
    const sql = obtenerSql();
    await sql`UPDATE authentication.verificacion SET usado = true
              WHERE cuenta_id = ${cuentaId} AND usado = false`;
  }

  async crearVerificacion(cuentaId, codigoHash, minutos) {
    const sql = obtenerSql();
    await sql`
      INSERT INTO authentication.verificacion (cuenta_id, codigo_hash, expira)
      VALUES (${cuentaId}, ${codigoHash}, now() + make_interval(mins => ${minutos}))`;
  }

  async buscarVerificacionActiva(cuentaId) {
    const sql = obtenerSql();
    const [fila] = await sql`
      SELECT id, codigo_hash, intentos, (expira < now()) AS vencida
      FROM authentication.verificacion
      WHERE cuenta_id = ${cuentaId} AND usado = false
      ORDER BY id DESC LIMIT 1`;
    return fila || null;
  }

  async sumarIntento(verificacionId) {
    const sql = obtenerSql();
    await sql`UPDATE authentication.verificacion SET intentos = intentos + 1 WHERE id = ${verificacionId}`;
  }

  // Uso único atómico: devuelve true solo para la primera petición que lo consume
  async consumirVerificacion(verificacionId) {
    const sql = obtenerSql();
    const filas = await sql`
      UPDATE authentication.verificacion SET usado = true
      WHERE id = ${verificacionId} AND usado = false RETURNING id`;
    return filas.length === 1;
  }

  // ---- state de OAuth (en base de datos: el servicio puede reiniciarse o tener varias instancias)
  // Guarda también el code_challenge de PKCE que envió la app al iniciar el ingreso.
  async guardarState(stateHash, proveedor, minutos, codeChallenge) {
    const sql = obtenerSql();
    await sql`
      INSERT INTO authentication.oauth_state (state_hash, proveedor, expira, code_challenge)
      VALUES (${stateHash}, ${proveedor}, now() + make_interval(mins => ${minutos}), ${codeChallenge})`;
  }

  // Devuelve la fila consumida ({ code_challenge }) o null si el state no existe o venció.
  async consumirState(stateHash, proveedor) {
    const sql = obtenerSql();
    const [fila] = await sql`
      DELETE FROM authentication.oauth_state
      WHERE state_hash = ${stateHash} AND proveedor = ${proveedor} AND expira > now()
      RETURNING code_challenge`;
    return fila || null;
  }

  // ---- Código de un solo uso que el cliente cambia por el JWT (atado al code_challenge)
  async guardarCodigoOAuth(codigoHash, cuentaId, minutos, codeChallenge) {
    const sql = obtenerSql();
    await sql`
      INSERT INTO authentication.oauth_codigo (codigo_hash, cuenta_id, expira, code_challenge)
      VALUES (${codigoHash}, ${cuentaId}, now() + make_interval(mins => ${minutos}), ${codeChallenge})`;
  }

  // Devuelve { cuenta_id, code_challenge } o null si el código no existe, ya se usó o venció.
  async consumirCodigoOAuth(codigoHash) {
    const sql = obtenerSql();
    const [fila] = await sql`
      UPDATE authentication.oauth_codigo SET usado = true
      WHERE codigo_hash = ${codigoHash} AND usado = false AND expira > now()
      RETURNING cuenta_id, code_challenge`;
    return fila || null;
  }
}

module.exports = new CuentaRepository();
