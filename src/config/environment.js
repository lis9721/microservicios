// Variables de entorno centralizadas. Nada secreto vive en el código.
require('dotenv').config();

const environment = {
  port: Number(process.env.PORT || process.env.SERVER_PORT) || 3001,
  publicUrl: (process.env.PUBLIC_URL || '').replace(/\/$/, ''),
  appRedirectUrl: process.env.APP_REDIRECT_URL || '',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  db: {
    url: process.env.DATABASE_URL || '',
    prepare: process.env.DB_PREPARE !== 'false',
    // 'require' para Supabase (por defecto); 'false' solo para una base local sin SSL en desarrollo
    ssl: process.env.DB_SSL === 'false' ? false : 'require'
  },
  jwt: {
    secret: process.env.JWT_SECRET || '',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  },
  emailjs: {
    serviceId: process.env.EMAILJS_SERVICE_ID || '',
    templateId: process.env.EMAILJS_TEMPLATE_ID || '',
    publicKey: process.env.EMAILJS_PUBLIC_KEY || '',
    privateKey: process.env.EMAILJS_PRIVATE_KEY || ''
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || ''
  },
  facebook: {
    appId: process.env.FACEBOOK_APP_ID || '',
    appSecret: process.env.FACEBOOK_APP_SECRET || ''
  }
};

module.exports = environment;
