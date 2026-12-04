// Punto de entrada. Exporta la app (Vercel) y, si se ejecuta directo, abre el puerto (local/Render).
const app = require('./config/app');
const environment = require('./config/environment');

if (!environment.jwt.secret) {
  console.error('Falta la variable JWT_SECRET: sin ella no se pueden firmar tokens');
  if (require.main === module) process.exit(1);
}

if (require.main === module) {
  app.listen(environment.port, () => {
    console.log(`Servicio de autenticación escuchando en el puerto ${environment.port}`);
  });
}

module.exports = app;
