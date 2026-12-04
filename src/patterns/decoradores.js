// PATRÓN DECORATOR: añade comportamiento a una función asíncrona sin modificarla.
// Se apilan sobre la llamada a srv-gestion: registro de tiempos + reintentos.
const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Reintenta cuando la falla es de comunicación (502/503), no cuando el servicio contestó 401, etc.
function conReintentos(fn, { intentos = 2, esperaMs = 1500 } = {}) {
  return async (...args) => {
    let ultimo;
    for (let i = 0; i <= intentos; i += 1) {
      try {
        return await fn(...args);
      } catch (error) {
        ultimo = error;
        const reintentable = error.statusCode === 502 || error.statusCode === 503;
        if (!reintentable || i === intentos) break;
        console.warn(`[reintento ${i + 1}/${intentos}] ${error.message}`);
        await esperar(esperaMs);
      }
    }
    throw ultimo;
  };
}

function conTiempos(fn, etiqueta) {
  return async (...args) => {
    const inicio = Date.now();
    try {
      return await fn(...args);
    } finally {
      console.log(`[tiempos] ${etiqueta}: ${Date.now() - inicio} ms`);
    }
  };
}

module.exports = { conReintentos, conTiempos };
