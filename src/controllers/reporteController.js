const facade = require('../services/ReporteFacade');
const { asyncHandler } = require('../utils/helpers');

const personas = asyncHandler(async (req, res) => {
  const token = req.headers.authorization.split(' ')[1];
  // Si algo falla, el error llega al errorHandler en JSON: nunca se envía un PDF incompleto
  const pdf = await facade.generarReporte({ tipo: 'personas', token, correo: req.cuenta.correo });

  const dia = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="reporte_personas_${dia}.pdf"`,
    'Content-Length': pdf.length
  });
  res.send(pdf); // el PDF no se guarda en el servidor
});

module.exports = { personas };
