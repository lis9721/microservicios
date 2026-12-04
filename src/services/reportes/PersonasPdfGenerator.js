// Dibuja el PDF con el paquete npm `pdfkit` (declarado en dependencies).
// Helvetica estándar de PDF cubre tildes y eñes (codificación WinAnsi).
const PDFDocument = require('pdfkit');

const AZUL = '#1f3a5f';
const GRIS = '#555555';

const fechaCorta = (texto) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(texto || ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '—';
};

class PersonasPdfGenerator {
  // datos: { personas, correo, generadoEn (Date) }
  generar({ personas, correo, generadoEn }) {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 50, bufferPages: true, info: { Title: 'Reporte de personal' } });
      const trozos = [];
      doc.on('data', (t) => trozos.push(t));
      doc.on('end', () => resolve(Buffer.concat(trozos)));
      doc.on('error', reject);

      try {
        this.#encabezado(doc, { total: personas.length, correo, generadoEn });
        if (personas.length === 0) {
          doc.moveDown(2).font('Helvetica-Oblique').fontSize(12).fillColor(GRIS)
            .text('No hay personas activas registradas.', { align: 'center' });
        }
        personas.forEach((p, i) => this.#persona(doc, p, i + 1));
        this.#paginacion(doc);
        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  #encabezado(doc, { total, correo, generadoEn }) {
    const formato = new Intl.DateTimeFormat('es-CO', {
      dateStyle: 'long', timeStyle: 'medium', timeZone: 'America/Bogota'
    }).format(generadoEn);
    doc.font('Helvetica-Bold').fontSize(20).fillColor(AZUL).text('Reporte de personal');
    doc.moveDown(0.3).font('Helvetica').fontSize(10).fillColor(GRIS)
      .text(`Generado: ${formato}`)
      .text(`Solicitado por: ${correo}`)
      .text(`Total de personas: ${total}`);
    doc.moveDown(0.5);
    this.#linea(doc);
  }

  #linea(doc) {
    const y = doc.y + 2;
    doc.moveTo(doc.page.margins.left, y).lineTo(doc.page.width - doc.page.margins.right, y)
      .strokeColor('#cccccc').lineWidth(0.7).stroke();
    doc.moveDown(0.6);
  }

  #persona(doc, p, numero) {
    // Evita dejar el título de una persona solo al final de la página
    if (doc.y > doc.page.height - doc.page.margins.bottom - 110) doc.addPage();

    doc.font('Helvetica-Bold').fontSize(12).fillColor(AZUL).text(`${numero}. ${p.nombreCompleto}`);
    doc.font('Helvetica').fontSize(10).fillColor('#000000')
      .text(`Nacimiento: ${fechaCorta(p.fechaNacimiento)}    Edad: ${p.edad} años    Ciudad: ${p.ciudadDomicilio}`);

    doc.moveDown(0.3).font('Helvetica-Bold').fontSize(10).text('Teléfonos');
    doc.font('Helvetica');
    if (!p.telefonos?.length) doc.fillColor(GRIS).text('Sin registros');
    else p.telefonos.forEach((t) => {
      doc.fillColor('#000000').text(`• ${t.numeroTelefono} (${t.tipoTelefono}) — ${t.activo === 1 ? 'activo' : 'inactivo'}`);
    });

    doc.moveDown(0.3).font('Helvetica-Bold').fillColor('#000000').text('Perfiles sociales');
    doc.font('Helvetica');
    if (!p.perfilesSociales?.length) doc.fillColor(GRIS).text('Sin registros');
    else p.perfilesSociales.forEach((s) => {
      doc.fillColor('#000000').text(`• ${s.nombreRed || 'Red'}: ${s.urlPerfil}`, { width: doc.page.width - 100 });
    });

    doc.moveDown(0.6);
    this.#linea(doc);
  }

  // "Página X de Y" en todas las páginas (se escribe al final, cuando ya se conoce el total)
  #paginacion(doc) {
    const { start, count } = doc.bufferedPageRange();
    for (let i = 0; i < count; i += 1) {
      doc.switchToPage(start + i);
      const margenInferior = doc.page.margins.bottom;
      doc.page.margins.bottom = 0; // si no, escribir tan abajo crearía una página nueva
      doc.font('Helvetica').fontSize(9).fillColor(GRIS)
        .text(`Página ${i + 1} de ${count}`, 50, doc.page.height - 35, { width: doc.page.width - 100, align: 'center', lineBreak: false });
      doc.page.margins.bottom = margenInferior;
    }
  }
}

module.exports = PersonasPdfGenerator;
