require('dotenv').config();

module.exports = {
  port: Number(process.env.PORT || process.env.SERVER_PORT) || 3000,
  corsOrigin: process.env.CORS_ORIGIN || '*',
  // ssl 'require' para Supabase (por defecto); DB_SSL=false solo para una base local sin SSL en desarrollo
  db: { url: process.env.DATABASE_URL || '', prepare: process.env.DB_PREPARE !== 'false', ssl: process.env.DB_SSL === 'false' ? false : 'require' },
  jwt: { secret: process.env.JWT_SECRET || '' }
};
