# La Máquina de Decisiones — Evaluador de Crédito

## ¿Qué hace esta aplicación?

Evalúa solicitudes de crédito ficticias aplicando reglas de negocio claras.
Calcula la capacidad de pago, la cuota estimada, el nivel de riesgo y emite
una decisión: **aprobado**, **aprobado con codeudor** o **rechazado**.

---

## Estructura del proyecto

```
maquina-decisiones/
├── index.html       ← Interfaz visual del formulario y resultado
├── evaluator.js     ← Lógica de evaluación pura (sin UI)
├── README.md        ← Este archivo: casos de prueba
└── DECISIONES.md    ← Razonamiento detrás de las reglas
```

---

## Cómo ejecutar

1. Abre la carpeta del proyecto.
2. Haz doble clic en `index.html`.
3. El navegador abre la aplicación directamente. No necesitas servidor.

---

## Cómo probar `evaluateCreditApplication` por separado

```js
// En la consola del navegador (F12 → Console), con index.html abierto:
const resultado = evaluateCreditApplication({
  nombre: 'Test',
  edad: 28,
  ingresosMensuales: 3000000,
  gastosMensuales: 1200000,
  valorSolicitado: 8000000,
  numeroCuotas: 24,
  historialCrediticio: 'bueno',
  tieneEmpleo: true,
  tieneCodeudor: false,
});
console.log(resultado);
```

---

## Reglas implementadas

| # | Regla | Efecto |
|---|-------|--------|
| R1 | Menor de 18 años | Rechazo inmediato |
| R2 | Gastos ≥ Ingresos | Rechazo inmediato |
| R3 | Historial malo | +3 puntos de riesgo |
| R4 | Historial regular | +1 punto de riesgo |
| R5 | Sin empleo | +2 puntos de riesgo |
| R6 | Cuota > 60% de capacidad | +3 puntos de riesgo |
| R7 | Cuota 40–60% de capacidad | +2 puntos de riesgo |
| R8 | Cuota 25–40% de capacidad | +1 punto de riesgo |
| R9 | Edad > 70 sin empleo | +1 punto de riesgo extra |
| R10 | Puntaje 0–2 | Riesgo bajo → APROBADO |
| R11 | Puntaje 3–5 | Riesgo medio → codeudor obligatorio |
| R12 | Puntaje 6–7 con codeudor | Riesgo alto mitigado → APROBADO CON CODEUDOR |
| R13 | Puntaje ≥ 8 | Riesgo alto → RECHAZADO absoluto |

---

## Casos de prueba manuales

> Formato: Entrada → Resultado esperado → Justificación

---

### Caso 1 — Aprobación directa (perfil ideal)

**Datos:**
- Edad: 32 | Ingresos: $4.000.000 | Gastos: $1.500.000
- Valor solicitado: $8.000.000 | Cuotas: 24
- Historial: bueno | Empleo: sí | Codeudor: no

**Resultado esperado:** ✅ APROBADO

**Justificación:**
- Capacidad mensual: $2.500.000
- Cuota estimada ≈ $386.000 → representa ~15% de capacidad (saludable)
- Historial bueno (0 pts) + empleo (0 pts) = puntaje 0
- Riesgo bajo → aprobado directo

---

### Caso 2 — Menor de edad

**Datos:**
- Edad: 16 | Ingresos: $5.000.000 | Gastos: $1.000.000
- Valor: $10.000.000 | Cuotas: 36
- Historial: bueno | Empleo: sí | Codeudor: sí

**Resultado esperado:** ❌ RECHAZADO

**Justificación:**
- Regla R1 aplica inmediatamente sin importar ningún otro factor.
- El codeudor no puede compensar una prohibición legal.

---

### Caso 3 — Gastos superan ingresos

**Datos:**
- Edad: 40 | Ingresos: $2.000.000 | Gastos: $2.500.000
- Valor: $5.000.000 | Cuotas: 12
- Historial: regular | Empleo: sí | Codeudor: sí

**Resultado esperado:** ❌ RECHAZADO

**Justificación:**
- Gastos ($2.500.000) > Ingresos ($2.000.000): capacidad negativa.
- Regla R2: rechazo inmediato. No hay base financiera para ningún crédito.

---

### Caso 4 — Riesgo medio, aprobado con codeudor

**Datos:**
- Edad: 27 | Ingresos: $2.500.000 | Gastos: $1.400.000
- Valor: $6.000.000 | Cuotas: 18
- Historial: regular | Empleo: no | Codeudor: sí

**Resultado esperado:** ⚠️ APROBADO CON CODEUDOR

**Justificación:**
- Capacidad: $1.100.000
- Cuota estimada ≈ $384.000 → ~35% de capacidad (R8: +1 pt)
- Historial regular (+1 pt) + sin empleo (+2 pts) + cuota ajustada (+1 pt) = 5 pts
- Riesgo medio con codeudor → aprobado con codeudor

---

### Caso 5 — Riesgo medio, rechazado por falta de codeudor

**Datos:**
- Edad: 27 | Ingresos: $2.500.000 | Gastos: $1.400.000
- Valor: $6.000.000 | Cuotas: 18
- Historial: regular | Empleo: no | Codeudor: no

**Resultado esperado:** ❌ RECHAZADO

**Justificación:**
- Mismos datos que caso 4 pero sin codeudor.
- Puntaje 5 = riesgo medio, pero sin respaldo → rechazado.
- El codeudor es lo que marcaba la diferencia en este perfil.

---

### Caso 6 — Historial malo con codeudor (riesgo alto mitigado)

**Datos:**
- Edad: 35 | Ingresos: $5.000.000 | Gastos: $2.000.000
- Valor: $10.000.000 | Cuotas: 36
- Historial: malo | Empleo: sí | Codeudor: sí

**Resultado esperado:** ⚠️ APROBADO CON CODEUDOR

**Justificación:**
- Capacidad: $3.000.000
- Cuota ≈ $334.000 → ~11% de capacidad (saludable: 0 pts adicionales)
- Historial malo (+3 pts) + empleo OK (0 pts) = 3 pts → riesgo medio
- El codeudor permite aprobar con condiciones.
- ⚠️ Si el puntaje fuera ≥ 8, ni el codeudor alcanzaría.

---

### Caso 7 — Rechazo absoluto (riesgo muy alto, ni el codeudor ayuda)

**Datos:**
- Edad: 45 | Ingresos: $1.800.000 | Gastos: $1.200.000
- Valor: $15.000.000 | Cuotas: 12
- Historial: malo | Empleo: no | Codeudor: sí

**Resultado esperado:** ❌ RECHAZADO

**Justificación:**
- Capacidad: $600.000
- Cuota ≈ $1.373.000 → supera 100% de capacidad (+3 pts)
- Historial malo (+3 pts) + sin empleo (+2 pts) = 8 puntos totales
- Puntaje ≥ 8: riesgo alto sin margen de mitigación → rechazado absoluto.

---

### Caso 8 — Adulto mayor sin empleo, cuota ajustada, aprobado con codeudor

**Datos:**
- Edad: 72 | Ingresos: $3.000.000 (pensión) | Gastos: $1.800.000
- Valor: $5.000.000 | Cuotas: 24
- Historial: bueno | Empleo: no | Codeudor: sí

**Resultado esperado:** ⚠️ APROBADO CON CODEUDOR

**Justificación:**
- Capacidad: $1.200.000
- Cuota ≈ $256.000 → ~21% (saludable: 0 pts adicionales)
- Sin empleo (+2 pts) + mayor de 70 sin empleo (+1 pt) = 3 pts → riesgo medio
- El codeudor permite aprobar. El historial bueno evita que el riesgo escale más.

---

## Tabla resumen de casos

| Caso | Nombre            | Resultado            | Puntos riesgo | Factor decisivo            |
|------|-------------------|----------------------|---------------|----------------------------|
| 1    | Perfil ideal       | ✅ Aprobado           | 0             | Todo en orden              |
| 2    | Menor de edad      | ❌ Rechazado          | —             | Edad < 18 (regla dura)     |
| 3    | Gastos > Ingresos  | ❌ Rechazado          | —             | Capacidad negativa         |
| 4    | Riesgo medio + cod | ⚠️ Con codeudor      | 5             | Codeudor mitiga el riesgo  |
| 5    | Riesgo medio s/cod | ❌ Rechazado          | 5             | Sin codeudor               |
| 6    | Mal historial+cod  | ⚠️ Con codeudor      | 3             | Capacidad OK, cod ayuda    |
| 7    | Rechazo absoluto   | ❌ Rechazado          | 8             | Demasiados factores malos  |
| 8    | Adulto mayor+cod   | ⚠️ Con codeudor      | 3             | Sin empleo, mayor 70       |
