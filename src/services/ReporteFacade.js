// PATRÓN FACADE: un único método que oculta los pasos del reporte
// (consultar a gestión -> elegir el generador -> dibujar el PDF).
const { obtenerPersonas } = require('./gestionClient');
const GeneradorFactory = require('../patterns/GeneradorFactory');

class ReporteFacade {
  async generarReporte({ tipo = 'personas', token, correo }) {
    const personas = await obtenerPersonas(token);       // 1. datos por HTTPS (con reintentos)
    const generador = GeneradorFactory.crear(tipo);      // 2. Factory
    return generador.generar({ personas, correo, generadoEn: new Date() }); // 3. PDF en memoria
  }
}
module.exports = new ReporteFacade();
