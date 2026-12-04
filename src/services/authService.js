// Lógica de cuentas con correo: registro, verificación, reenvío y login.
const repo = require('../repositories/cuentaRepository');
const Cuenta = require('../models/Cuenta');
const eventos = require('../patterns/EventosCuenta');
const verificacionService = require('./verificacionService');
const { generarHash, verificarPassword } = require('../utils/password');
const { hashCodigo, iguales } = require('../utils/codes');
const { firmarToken } = require('../utils/token');
const { validarCorreo, validarPassword, validarCodigo } = require('../utils/validators');
const { crearError, registrarError } = require('../utils/helpers');

const MAX_INTENTOS = 5;

// OBSERVER: al registrarse una cuenta se dispara el correo de verificación
eventos.suscribir('cuenta.registrada', ({ cuenta }) => verificacionService.emitirYEnviar(cuenta));

// Hash "señuelo": con un correo inexistente se compara igual, para que la respuesta
// tarde lo mismo y no revele qué correos existen.
let hashSenuelo = null;
const obtenerSenuelo = async () => (hashSenuelo ??= await generarHash('cuenta-inexistente-Aa1'));

class AuthService {
  async registrar({ correo, password, nombre }) {
    try {
      const nueva = new Cuenta({ correo, nombre }); // valida correo y nombre
      validarPassword(password);

      if (await repo.buscarPorCorreo(nueva.correo)) {
        throw crearError('Ya existe una cuenta con ese correo', 409);
      }

      const fila = await repo.crear({
        correo: nueva.correo,
        nombre: nueva.nombre,
        passwordHash: await generarHash(password),
        verificada: false // nunca se toma de lo que envía el cliente
      });
      const cuenta = Cuenta.desdeFila(fila);

      // Si el correo falla, el registro no se cae: se informa y la persona pide el reenvío
      const [resultado] = await eventos.notificar('cuenta.registrada', { cuenta });
      if (resultado && !resultado.ok) {
        registrarError('AuthService.registrar', resultado.error);
        return {
          cuenta,
          correoEnviado: false,
          aviso: 'La cuenta se creó, pero no se pudo enviar el correo. Solicite el reenvío de la verificación.'
        };
      }
      return { cuenta, correoEnviado: true };
    } catch (error) {
      registrarError('AuthService.registrar', error);
      throw error;
    }
  }

  async verificar({ correo, codigo }) {
    const correoLimpio = validarCorreo(correo);
    const codigoLimpio = validarCodigo(codigo);
    const invalido = () => crearError('El código es inválido, ya se usó o venció', 400);

    const cuenta = await repo.buscarPorCorreo(correoLimpio);
    if (!cuenta) throw invalido();
    if (cuenta.verificada) throw invalido(); // ya verificada: el código ya no es válido (no es un 200)

    const verificacion = await repo.buscarVerificacionActiva(cuenta.id);
    if (!verificacion || verificacion.vencida) throw invalido();
    if (verificacion.intentos >= MAX_INTENTOS) {
      throw crearError('Se superó el máximo de intentos. Solicite un nuevo código', 400);
    }

    if (!iguales(hashCodigo(codigoLimpio), verificacion.codigo_hash)) {
      await repo.sumarIntento(verificacion.id);
      throw invalido();
    }
    if (!(await repo.consumirVerificacion(verificacion.id))) throw invalido();
    await repo.marcarVerificada(cuenta.id);
  }

  async reenviarVerificacion({ correo }) {
    const cuenta = await repo.buscarPorCorreo(validarCorreo(correo));
    // Respuesta idéntica exista o no la cuenta, para no revelar correos registrados
    if (!cuenta || cuenta.verificada) return;
    await verificacionService.emitirYEnviar(Cuenta.desdeFila(cuenta)); // lanza 502 si el correo falla
  }

  async login({ correo, password }) {
    try {
      const correoLimpio = validarCorreo(correo);
      const cuenta = await repo.buscarPorCorreo(correoLimpio);

      const coincide = await verificarPassword(
        String(password ?? ''),
        cuenta?.password_hash || (await obtenerSenuelo())
      );
      // Mismo mensaje para correo inexistente, clave errada o cuenta solo de Google/Facebook
      if (!cuenta || !cuenta.password_hash || !coincide) {
        throw crearError('Correo o contraseña incorrectos', 401);
      }
      if (!cuenta.verificada) {
        throw crearError('La cuenta aún no está verificada. Revise su correo o solicite el reenvío', 403);
      }
      const modelo = Cuenta.desdeFila(cuenta);
      return { token: firmarToken(modelo), cuenta: modelo };
    } catch (error) {
      registrarError('AuthService.login', error);
      throw error;
    }
  }

  async perfil(cuentaId) {
    const fila = await repo.buscarPorId(Number(cuentaId));
    if (!fila) throw crearError('Cuenta no encontrada', 404);
    return Cuenta.desdeFila(fila);
  }
}

module.exports = new AuthService();
