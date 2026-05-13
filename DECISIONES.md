# DECISIONES.md — Razonamiento detrás de las reglas

## ¿Por qué elegí estas reglas?

No tomé las reglas de un libro de texto ni de la primera búsqueda en Google.
Las construí pensando en tres preguntas concretas:

1. **¿Qué le impide absolutamente a alguien pagar?** (reglas duras)
2. **¿Qué hace más probable que no pague?** (factores de riesgo)
3. **¿Qué puede compensar un riesgo sin eliminarlo?** (mitigadores)

---

### Las reglas duras (rechazo inmediato)

**Menor de 18 años** → No es una decisión financiera, es legal. En Colombia,
los menores no tienen capacidad jurídica para contraer deudas. No importa
cuánto ganen sus padres ni si tienen codeudor: no aplica.

**Gastos ≥ Ingresos** → Si ya hoy no le alcanza el dinero para vivir, agregarle
una cuota mensual no va a mejorar eso. Es matemáticamente imposible que pague
sin entrar en espiral de deuda. Aquí no hay matiz posible.

---

### El sistema de puntaje de riesgo

Elegí un sistema de puntaje acumulativo porque refleja mejor la realidad que
reglas binarias separadas. En crédito real, los factores se combinan: alguien
sin empleo con historial malo es más riesgoso que la suma de sus partes.

**¿Por qué el historial malo vale +3 y no +2 o +5?**
Porque es el indicador histórico más confiable de comportamiento futuro.
Si alguien ya demostró que no paga, eso vale más que cualquier otro factor.
Pero tampoco es automáticamente definitivo — un historial malo con excelente
capacidad de pago y empleo estable puede aún ser viable con codeudor.

**¿Por qué sin empleo vale +2?**
Porque "sin empleo" no siempre significa "sin ingresos". Puede tener rentas,
negocios, pensión. Le doy un peso importante pero no definitivo. El problema
no es la etiqueta "empleo", es la estabilidad y verificabilidad del ingreso.

**¿Por qué la cuota tiene rangos y no un solo umbral?**
Porque el riesgo no es digital. Una cuota que consume el 30% de tu capacidad
es diferente al 55%. Usar rangos me permite graduar la decisión y no rechazar
automáticamente a alguien que está apenas sobre un umbral arbitrario.

---

## ¿Qué pasa si una persona tiene buen historial pero poca capacidad de pago?

Este es el caso más interesante y el que mejor revela las tensiones del modelo.

Supongamos: historial bueno (0 pts), empleo activo (0 pts), pero la cuota
representa el 65% de su capacidad mensual disponible (+3 pts). Puntaje = 3.

Resultado: **riesgo medio → necesita codeudor**.

¿Es justo? Depende del punto de vista:

- **Desde la óptica del banco:** correcto. El historial pasado no garantiza
  que pueda físicamente pagar una cuota tan alta. El problema no es su voluntad
  de pago, sino su capacidad matemática de hacerlo. Si algo sale mal (enfermedad,
  despido), cae de inmediato.

- **Desde la óptica del solicitante:** frustrante. Lleva años pagando bien y
  ahora le piden un codeudor. Pero esto es exactamente lo que debería pasar:
  el sistema no castiga su historial, solo reconoce que el monto pedido es
  demasiado grande para sus ingresos actuales. La solución no es aprobar el
  crédito — es pedirle menos dinero o más cuotas para bajar la cuota mensual.

**Conclusión:** Buen historial ≠ capacidad ilimitada. El historial mejora la
tasa de interés (en mi modelo, los perfiles buenos pagan menos), pero no reemplaza
la capacidad financiera. Esta distinción es fundamental y muchos modelos simples
la ignoran.

---

## ¿Qué pasa si alguien tiene mal historial pero codeudor?

Supongamos: historial malo (+3 pts), empleo activo (0 pts), cuota saludable
al 20% de capacidad (0 pts). Puntaje = 3. Tiene codeudor.

Resultado: **riesgo medio → APROBADO CON CODEUDOR**.

¿Es correcto aprobar esto? Sí, pero con matices muy importantes:

- El mal historial dice que *en el pasado* no pagó bien. No dice que nunca
  pagará. Si hoy tiene empleo estable, buena capacidad y un codeudor que responde,
  el riesgo es manejable.

- El codeudor aquí no es solo un requisito burocrático: es el seguro real de
  que alguien con activos y buen historial responde si el solicitante falla.

- **Lo que NO haría:** aprobar a alguien con historial malo, sin empleo Y cuota
  alta, solo porque tiene codeudor. Ese es el caso del Caso 7 del README, y ahí
  el rechazo es absoluto. El codeudor no puede compensar cuando todo lo demás falla.

**La regla práctica que apliqué:** el codeudor puede mover la decisión hasta
un puntaje de 7. En puntajes de 8 o más, el riesgo sistémico es tan alto que
aprobar haría daño a todos: al solicitante (deuda impagable), al codeudor (hereda
la deuda) y al banco (pérdida segura).

---

## ¿Qué cambiaría si esto fuera una fintech real?

Varias cosas, ordenadas de más a menos urgente:

### 1. Fuentes de datos externas reales
Hoy el historial crediticio lo elige el usuario (bueno/regular/malo). En una
fintech real, esto se consulta automáticamente en centrales de riesgo (Datacrédito,
TransUnión en Colombia). Nadie se autoreporta como "malo".

### 2. Score crediticio numérico, no categórico
En lugar de bueno/regular/malo, usaría el score de las centrales (0–1000 en
Colombia). Esto permite umbrales más finos: no es lo mismo 450 que 399.

### 3. Verificación de ingresos
Los ingresos y gastos los declara el usuario. En producción, se verifican con:
- Desprendibles de nómina
- Extractos bancarios (Open Banking)
- Declaración de renta
- APIs de DIAN o de nómina electrónica

### 4. Modelos de machine learning complementarios
Las reglas de negocio son el piso mínimo, no el techo. Un modelo de ML entrenado
con datos históricos de cartera captura patrones que las reglas fijas no ven.
Las reglas siguen siendo necesarias para gobernanza y explicabilidad regulatoria
(en Colombia, la SFC exige que las decisiones crediticias sean explicables).

### 5. Política antifraude
Verificación de identidad, geolocalización, device fingerprint, detección de
solicitudes duplicadas desde el mismo dispositivo. Nada de esto existe en esta
demo.

### 6. Tasas dinámicas por producto, no por perfil genérico
La tasa no debería calcularse solo con historial y empleo. Debería depender del
plazo, del monto, de la política de riesgo del momento y del fondeo disponible.

### 7. Logging y auditoría
Cada decisión debe quedar registrada con timestamp, datos de entrada, resultado
y versión del motor de reglas. Esto es obligatorio para cumplimiento regulatorio
y para detectar sesgos sistemáticos en el modelo.

### 8. A/B testing de umbrales
¿El umbral del 40% es el mejor? Quizás con datos históricos se descubre que el
35% predice mejor el default. Los umbrales deben calibrarse con datos reales,
no establecerse a priori como hice aquí.

---

## Reflexión final

La mayor trampa en este tipo de ejercicios es creer que las reglas son neutrales.
No lo son. Decidir que "sin empleo" sube el riesgo excluye sistemáticamente a
trabajadores informales, una realidad masiva en Colombia. En una fintech real,
habría que pensar cuidadosamente si ese factor es predictivo del default o si
simplemente reproduce exclusión financiera histórica.

Las reglas de este modelo son un punto de partida razonable para una demo.
En producción, tendrían que validarse contra datos reales, revisarse por un
comité de ética de crédito y ajustarse continuamente.
