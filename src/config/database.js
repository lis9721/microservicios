// PATRÓN SINGLETON: el pool de conexiones se crea una sola vez y se comparte.
// Con el pooler de Supabase en modo "transaction" (Vercel) hay que desactivar
// las sentencias preparadas: DB_PREPARE=false.
const postgres = require('postgres');
const environment = require('./environment');

let instancia = null;

function obtenerSql() {
  if (!instancia) {
    if (!environment.db.url) {
      throw new Error('Falta la variable DATABASE_URL');
    }
    instancia = postgres(environment.db.url, {
      ssl: environment.db.ssl,
      prepare: environment.db.prepare,
      max: 5,
      idle_timeout: 20,
      connect_timeout: 15
    });
  }
  return instancia;
}

module.exports = { obtenerSql };
