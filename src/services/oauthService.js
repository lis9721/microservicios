// Flujo Authorization Code manejado por el backend (state aleatorio, vinculación por correo,
// código de un solo uso). El JWT nunca viaja en la URL. Se protege el código con PKCE (S256).
const crypto = require('crypto');
const repo = require('../repositories/cuentaRepository');
const Cuenta = require('../models/Cuenta');
const EstrategiaFactory = require('../patterns/EstrategiaFactory');
const environment = require('../config/environment');
const { tokenAleatorio, hashCodigo } = require('../utils/codes');
const { firmarToken } = require('../utils/token');
const { crearError, registrarError } = require('../utils/helpers');

const MINUTOS_STATE = 10;
const MINUTOS_CODIGO = 5;

const RE_CHALLENGE = /^[A-Za-z0-9_-]{43}$/;
const RE_VERIFIER = /^[A-Za-z0-9_-]{43,128}$/;

const redirectUri = (proveedor) => `${environment.publicUrl}/api/auth/${proveedor}/callback`;
const desafioDe = (verifier) => crypto.createHash('sha256').update(verifier).digest('base64url');

class OAuthService {
  // Paso 1: valida el PKCE, genera el state, lo guarda y devuelve la URL del proveedor.
  async iniciar(proveedor, { code_challenge, code_challenge_method } = {}) {
    if (code_challenge_method !== 'S256' || !RE_CHALLENGE.test(String(code_challenge || ''))) {
      throw crearError('Falta un code_challenge PKCE válido (método S256)', 400);
    }
    try {
      const estrategia = EstrategiaFactory.crear(proveedor);
      const state = tokenAleatorio(16);
      await repo.guardarState(hashCodigo(state), proveedor, MINUTOS_STATE, code_challenge);
      return estrategia.urlAutorizacion(state, redirectUri(proveedor));
    } catch (error) {
      registrarError('OAuthService.iniciar', error);
      throw error;
    }
  }

  // Paso 2: el proveedor regresa. Devuelve el código de un solo uso para el cliente.
  async completar(proveedor, { code, state, error }) {
    const estrategia = EstrategiaFactory.crear(proveedor);

    if (error) {
      throw crearError(`Se canceló el ingreso con ${proveedor} o el proveedor lo rechazó`, 401);
    }
    if (!state || !code) throw crearError('Faltan parámetros en la respuesta del proveedor', 400);
    const estado = await repo.consumirState(hashCodigo(String(state)), proveedor);
    if (!estado) {
      throw crearError('El parámetro state es inválido o venció. Inicie el ingreso de nuevo', 400);
    }

    const perfil = await estrategia.obtenerPerfil(String(code), redirectUri(proveedor));
    const cuenta = await this.#crearOVincular(perfil);

    const codigo = tokenAleatorio(32);
    await repo.guardarCodigoOAuth(hashCodigo(codigo), cuenta.id, MINUTOS_CODIGO, estado.code_challenge);
    return codigo;
  }

  // Una sola cuenta por correo: la identidad del proveedor se vincula a la cuenta existente
  async #crearOVincular(perfil) {
    const porIdentidad = await repo.buscarCuentaPorIdentidad(perfil.proveedor, perfil.proveedorId);
    if (porIdentidad) return porIdentidad;

    const modelo = new Cuenta({ correo: perfil.correo, nombre: perfil.nombre }); // valida
    let cuenta = await repo.buscarPorCorreo(modelo.correo);

    if (cuenta) {
      if (!cuenta.verificada) {
        // Alguien registró ese correo con clave sin verificarlo: se anula su clave
        await repo.anularPassword(cuenta.id);
        await repo.marcarVerificada(cuenta.id);
      }
    } else {
      cuenta = await repo.crear({
        correo: modelo.correo,
        nombre: modelo.nombre,
        passwordHash: null,
        verificada: true // el proveedor ya comprobó el correo
      });
    }
    await repo.vincularIdentidad(cuenta.id, perfil.proveedor, perfil.proveedorId);
    return cuenta;
  }

  // Paso 3: el cliente cambia el código y code_verifier por el JWT.
  async canjearCodigo(codigo, verifier) {
    const invalido = () => crearError('El código es inválido, ya se usó o venció', 401);
    if (!codigo || typeof codigo !== 'string') throw invalido();

    // El código se consume incluso si falla el verifier: no admite intentos repetidos.
    const filaCodigo = await repo.consumirCodigoOAuth(hashCodigo(codigo));
    if (!filaCodigo) throw invalido();

    const esperado = Buffer.from(filaCodigo.code_challenge || '');
    const recibido = Buffer.from(
      typeof verifier === 'string' && RE_VERIFIER.test(verifier) ? desafioDe(verifier) : ''
    );
    if (!esperado.length || esperado.length !== recibido.length || !crypto.timingSafeEqual(esperado, recibido)) {
      throw invalido();
    }

    const fila = await repo.buscarPorId(filaCodigo.cuenta_id);
    if (!fila) throw invalido();
    const cuenta = Cuenta.desdeFila(fila);
    return { token: firmarToken(cuenta), cuenta };
  }
}

module.exports = new OAuthService();
