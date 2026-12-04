// Sanitizadores/validadores (numeral 8.3). Lanzan 400 indicando el campo que falla.
const { crearError } = require('./helpers');

const TIPOS_TELEFONO = Object.freeze(['Celular', 'Fijo', 'Trabajo', 'Otro']);

const falla = (campo, mensaje) => crearError(`Dato inválido: ${campo}`, 400, [{ campo, mensaje }]);

function textoRequerido(valor, campo, max) {
  const texto = typeof valor === 'string' ? valor.trim().replace(/\s+/g, ' ') : '';
  if (!texto || texto.length > max) throw falla(campo, `Es obligatorio y no puede superar ${max} caracteres`);
  return texto;
}

function textoOpcional(valor, campo, max) {
  if (valor === undefined || valor === null || valor === '') return null;
  const texto = typeof valor === 'string' ? valor.trim().replace(/\s+/g, ' ') : '';
  if (!texto || texto.length > max) throw falla(campo, `No puede superar ${max} caracteres`);
  return texto;
}

function enteroPositivo(valor, campo) {
  const n = typeof valor === 'string' && /^\d+$/.test(valor.trim()) ? Number(valor) : valor;
  if (!Number.isInteger(n) || n <= 0 || n > 2147483647) throw falla(campo, 'Debe ser un entero positivo');
  return n;
}

// Día de calendario de hoy en Colombia, como [año, mes, día]
function hoyColombia() {
  const [a, m, d] = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }).split('-').map(Number);
  return [a, m, d];
}

// Fecha real (aaaa-mm-dd) y no futura. Se trabaja con texto para evitar corrimientos por zona horaria.
function fechaNoFutura(valor, campo) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof valor === 'string' ? valor.trim() : '');
  if (!m) throw falla(campo, 'Debe tener el formato aaaa-mm-dd');
  const [a, mes, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const real = new Date(Date.UTC(a, mes - 1, d));
  if (real.getUTCFullYear() !== a || real.getUTCMonth() !== mes - 1 || real.getUTCDate() !== d || a < 1900) {
    throw falla(campo, 'No es una fecha real');
  }
  const [ha, hm, hd] = hoyColombia();
  if (a > ha || (a === ha && (mes > hm || (mes === hm && d > hd)))) throw falla(campo, 'No puede ser una fecha futura');
  return `${m[1]}-${m[2]}-${m[3]}`;
}

function calcularEdad(fechaTexto) {
  const [a, m, d] = fechaTexto.split('-').map(Number);
  const [ha, hm, hd] = hoyColombia();
  let edad = ha - a;
  if (hm < m || (hm === m && hd < d)) edad -= 1;
  return edad;
}

function numeroTelefono(valor, campo) {
  const texto = typeof valor === 'string' ? valor.trim() : '';
  if (!/^\+?\d{7,15}$/.test(texto)) throw falla(campo, 'Debe tener entre 7 y 15 dígitos (admite + inicial)');
  return texto;
}

function tipoTelefono(valor, campo) {
  if (!TIPOS_TELEFONO.includes(valor)) throw falla(campo, `Debe ser uno de: ${TIPOS_TELEFONO.join(', ')}`);
  return valor;
}

function urlWeb(valor, campo, max) {
  const texto = textoRequerido(valor, campo, max);
  if (!/^https?:\/\/\S+$/i.test(texto)) throw falla(campo, 'Debe empezar por http:// o https://');
  return texto;
}

// Los campos de control nunca se aceptan del cliente
function indicadorActivo(valor, campo) {
  if (valor === undefined || valor === null) return 1;
  if (valor === 1 || valor === true || valor === '1') return 1;
  if (valor === 0 || valor === false || valor === '0') return 0;
  throw falla(campo, 'Debe ser 0 o 1');
}

module.exports = {
  TIPOS_TELEFONO, textoRequerido, textoOpcional, enteroPositivo, fechaNoFutura, calcularEdad,
  numeroTelefono, tipoTelefono, urlWeb, indicadorActivo
};
