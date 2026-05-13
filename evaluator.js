/**
 * ============================================================
 *  EVALUADOR DE CRÉDITO — La Máquina de Decisiones
 *  Archivo: evaluator.js
 *
 *  Este archivo contiene ÚNICAMENTE la lógica de evaluación.
 *  No tiene nada visual. Puede probarse de forma independiente.
 *
 *  SISTEMA DE PUNTAJE DE RIESGO:
 *  ─────────────────────────────
 *   0–2 puntos → Riesgo BAJO  → Aprobado directo
 *   3–5 puntos → Riesgo MEDIO → Aprobado con codeudor / Rechazado
 *   6+ puntos  → Riesgo ALTO  → Rechazado (codeudor no es suficiente)
 *
 *  FACTORES QUE SUMAN RIESGO:
 *  ─────────────────────────────
 *   +3  Historial malo
 *   +1  Historial regular
 *   +2  Sin empleo
 *   +1  Edad > 70 sin empleo
 *   +1  Cuota entre 25–40% de capacidad
 *   +2  Cuota entre 40–60% de capacidad
 *   +3  Cuota > 60% de capacidad (rechazo casi seguro)
 * ============================================================
 */

/**
 * Evalúa una solicitud de crédito y retorna la decisión completa.
 *
 * @param {Object}  data
 * @param {string}  data.nombre
 * @param {number}  data.edad
 * @param {number}  data.ingresosMensuales
 * @param {number}  data.gastosMensuales
 * @param {number}  data.valorSolicitado
 * @param {number}  data.numeroCuotas
 * @param {string}  data.historialCrediticio  'bueno' | 'regular' | 'malo'
 * @param {boolean} data.tieneEmpleo
 * @param {boolean} data.tieneCodeudor
 *
 * @returns {{ capacidadMensual, cuotaEstimada, tasaMensualPct,
 *             pctCuotaCapacidad, nivelRiesgo, resultado,
 *             puntajeRiesgo, razones }}
 */
function evaluateCreditApplication(data) {
  const {
    edad,
    ingresosMensuales,
    gastosMensuales,
    valorSolicitado,
    numeroCuotas,
    historialCrediticio,
    tieneEmpleo,
    tieneCodeudor,
  } = data;

  const razones       = [];
  let puntajeRiesgo   = 0;

  // ── CÁLCULOS BASE ───────────────────────────────────────────────
  const capacidadMensual    = ingresosMensuales - gastosMensuales;
  const tasaMensual         = _tasaInteres(historialCrediticio, tieneEmpleo);
  const cuotaEstimada       = _cuotaAmortizacion(valorSolicitado, tasaMensual, numeroCuotas);
  const pctCuotaCapacidad   = capacidadMensual > 0
                                ? (cuotaEstimada / capacidadMensual) * 100
                                : Infinity;

  // ── REGLA DURA 1: MENOR DE EDAD ─────────────────────────────────
  if (edad < 18) {
    return _resultado({
      capacidadMensual, cuotaEstimada, tasaMensual, pctCuotaCapacidad,
      nivelRiesgo: 'alto', resultado: 'rechazado', puntajeRiesgo: 10,
      razones: [{ tipo: 'error',
        texto: 'El solicitante tiene menos de 18 años. La ley prohíbe otorgar créditos a menores de edad.' }],
    });
  }

  // ── REGLA DURA 2: GASTOS ≥ INGRESOS ─────────────────────────────
  if (gastosMensuales >= ingresosMensuales) {
    return _resultado({
      capacidadMensual, cuotaEstimada, tasaMensual, pctCuotaCapacidad,
      nivelRiesgo: 'alto', resultado: 'rechazado', puntajeRiesgo: 10,
      razones: [{ tipo: 'error',
        texto: `Los gastos (${_fmt(gastosMensuales)}) igualan o superan los ingresos (${_fmt(ingresosMensuales)}). No existe capacidad de pago.` }],
    });
  }

  // ── REGLA 3: HISTORIAL CREDITICIO ───────────────────────────────
  if (historialCrediticio === 'malo') {
    puntajeRiesgo += 3;
    razones.push({ tipo: 'error',
      texto: 'Historial crediticio MALO: reportes negativos en centrales de riesgo. Probabilidad de incumplimiento muy alta.' });
  } else if (historialCrediticio === 'regular') {
    puntajeRiesgo += 1;
    razones.push({ tipo: 'warn',
      texto: 'Historial crediticio REGULAR: se presentaron demoras o inconsistencias menores en obligaciones pasadas.' });
  } else {
    razones.push({ tipo: 'ok',
      texto: 'Historial crediticio BUENO: el solicitante ha cumplido sus obligaciones sin novedades.' });
  }

  // ── REGLA 4: EMPLEO ─────────────────────────────────────────────
  if (!tieneEmpleo) {
    puntajeRiesgo += 2;
    razones.push({ tipo: 'warn',
      texto: 'Sin empleo formal activo: la fuente de ingresos no es estable ni verificable laboralmente.' });
  } else {
    razones.push({ tipo: 'ok',
      texto: 'Empleo activo: fuente de ingresos estable y verificable.' });
  }

  // ── REGLA 5: EDAD AVANZADA SIN EMPLEO ───────────────────────────
  if (edad > 70 && !tieneEmpleo) {
    puntajeRiesgo += 1;
    razones.push({ tipo: 'warn',
      texto: 'Mayor de 70 años sin empleo activo: debe verificarse pensión u otras fuentes de ingreso pasivo como garantía adicional.' });
  }

  // ── REGLA 6: RELACIÓN CUOTA / CAPACIDAD ─────────────────────────
  const pct = pctCuotaCapacidad;

  if (!isFinite(pct) || pct > 60) {
    puntajeRiesgo += 3;
    razones.push({ tipo: 'error',
      texto: `La cuota estimada (${_fmt(cuotaEstimada)}) supera el 60% de la capacidad mensual disponible (${_fmt(capacidadMensual)}). Riesgo de insolvencia inmediata.` });
  } else if (pct > 40) {
    puntajeRiesgo += 2;
    razones.push({ tipo: 'warn',
      texto: `La cuota (${_fmt(cuotaEstimada)}) representa el ${pct.toFixed(1)}% de la capacidad disponible. Supera el umbral recomendado del 40%.` });
  } else if (pct > 25) {
    puntajeRiesgo += 1;
    razones.push({ tipo: 'warn',
      texto: `La cuota (${_fmt(cuotaEstimada)}) representa el ${pct.toFixed(1)}% de la capacidad disponible (${_fmt(capacidadMensual)}). Es aceptable pero ajustado.` });
  } else {
    razones.push({ tipo: 'ok',
      texto: `La cuota (${_fmt(cuotaEstimada)}) representa el ${pct.toFixed(1)}% de la capacidad disponible (${_fmt(capacidadMensual)}). Relación financiera saludable.` });
  }

  // ── NIVEL DE RIESGO ─────────────────────────────────────────────
  const nivelRiesgo = puntajeRiesgo <= 2 ? 'bajo'
                    : puntajeRiesgo <= 5 ? 'medio'
                    : 'alto';

  // ── DECISIÓN FINAL ──────────────────────────────────────────────
  let resultado;

  if (nivelRiesgo === 'bajo') {
    resultado = 'aprobado';
    razones.push({ tipo: 'ok',
      texto: 'Perfil de riesgo bajo. Solicitud aprobada sin condiciones adicionales.' });

  } else if (nivelRiesgo === 'medio') {
    if (tieneCodeudor) {
      resultado = 'aprobado_con_codeudor';
      razones.push({ tipo: 'warn',
        texto: 'Riesgo medio. El codeudor respalda la operación y permite su aprobación de forma condicional.' });
    } else {
      resultado = 'rechazado';
      razones.push({ tipo: 'error',
        texto: 'Riesgo medio sin codeudor. Se requiere un codeudor para mitigar el riesgo y aprobar esta solicitud.' });
    }

  } else {
    // Riesgo alto: el codeudor solo ayuda en la zona baja del alto (6-7 pts)
    if (tieneCodeudor && puntajeRiesgo <= 7) {
      resultado = 'aprobado_con_codeudor';
      razones.push({ tipo: 'warn',
        texto: 'Riesgo alto mitigado por codeudor. Aprobación condicional con seguimiento especial requerido.' });
    } else {
      resultado = 'rechazado';
      razones.push({ tipo: 'error',
        texto: tieneCodeudor
          ? 'El riesgo acumulado es demasiado alto. El codeudor no es suficiente bajo las políticas actuales.'
          : 'Riesgo alto sin codeudor. La solicitud no cumple los criterios mínimos de aprobación.' });
    }
  }

  return _resultado({
    capacidadMensual, cuotaEstimada, tasaMensual, pctCuotaCapacidad,
    nivelRiesgo, resultado, puntajeRiesgo, razones,
  });
}

// ── FUNCIONES AUXILIARES (privadas) ────────────────────────────────

/**
 * Tasa mensual dinámica según perfil.
 * Base: 1.5% mensual (~19.6% EA — referencia mercado colombiano).
 * Los perfiles riesgosos pagan tasas más altas.
 */
function _tasaInteres(historial, tieneEmpleo) {
  let t = 0.015;
  if (historial === 'regular') t += 0.004;
  if (historial === 'malo')    t += 0.010;
  if (!tieneEmpleo)            t += 0.005;
  return t;
}

/**
 * Cuota mensual con amortización francesa (sistema estándar bancario).
 * C = P × [ i·(1+i)^n ] / [ (1+i)^n − 1 ]
 */
function _cuotaAmortizacion(P, i, n) {
  if (n <= 0 || P <= 0) return 0;
  if (i === 0)          return P / n;
  const pot = Math.pow(1 + i, n);
  return P * (i * pot) / (pot - 1);
}

/** Formatea número como pesos colombianos */
function _fmt(n) {
  return '$' + Math.round(n).toLocaleString('es-CO');
}

/** Construye el objeto de resultado estandarizado */
function _resultado({ capacidadMensual, cuotaEstimada, tasaMensual,
  pctCuotaCapacidad, nivelRiesgo, resultado, puntajeRiesgo = 0, razones }) {
  return {
    capacidadMensual:   Math.round(capacidadMensual),
    cuotaEstimada:      Math.round(cuotaEstimada),
    tasaMensualPct:     +(tasaMensual * 100).toFixed(2),
    pctCuotaCapacidad:  isFinite(pctCuotaCapacidad) ? +pctCuotaCapacidad.toFixed(1) : 999,
    nivelRiesgo,
    resultado,
    puntajeRiesgo,
    razones,
  };
}

// ── Exportar para Node.js / tests unitarios ────────────────────────
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { evaluateCreditApplication };
}
