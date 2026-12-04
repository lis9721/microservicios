require('dotenv').config();

module.exports = {
  port: Number(process.env.PORT || process.env.SERVER_PORT) || 3002,
  corsOrigin: process.env.CORS_ORIGIN || '*',
  jwt: { secret: process.env.JWT_SECRET || '' },
  gestion: {
    url: (process.env.GESTION_URL || '').replace(/\/$/, ''),
    timeoutMs: Number(process.env.GESTION_TIMEOUT_MS) || 30000,
    reintentos: Number(process.env.GESTION_REINTENTOS ?? 2)
  }
};
