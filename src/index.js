// Punto de entrada. Exporta la app (Vercel) y, si se ejecuta directo, abre el puerto (local/Render).
const app = require('./config/app');
const environment = require('./config/environment');

if (require.main === module) {
  if (!environment.jwt.secret) {
    console.error('Falta la variable JWT_SECRET: sin ella no se pueden verificar tokens');
    process.exit(1);
  }
  app.listen(environment.port, () => {
    console.log(`Servicio de gestión de personal escuchando en el puerto ${environment.port}`);
  });
}

module.exports = app;
