# Proyecto Educativo: Web Caza Heurísticas (10 Heurísticas de Jakob Nielsen)

## 1. Contexto General de la Idea
* **Nombre de la actividad:** Web Caza Heurísticas
* **Contexto académico:** Actividad de seguimiento #2 para una cátedra universitaria de tecnología/ingeniería (CátedraTech).
* **Formato y duración:** Sesión participativa en salón de clase (aproximadamente 45–60 minutos, diseñada para aplicarse en una franja horaria de clase presencial o híbrida).
* **Público objetivo:** Estudiantes universitarios de carreras tecnológicas, ingeniería de software, diseño o afines que están aprendiendo a evaluar y construir interfaces de usuario (UX/UI).
* **Objetivo pedagógico:** Lograr que los estudiantes comprendan y apliquen las **10 heurísticas de usabilidad de Jakob Nielsen** mediante el aprendizaje activo (ensayo, error y diagnóstico) en lugar de memorizar teoría pasiva.

---

## 2. Mecánica y Estructura Pedagógica
Para reducir la carga cognitiva de los estudiantes en el salón, las 10 heurísticas no se presentan como una lista plana, sino agrupadas en **3 bloques temáticos**:

1. **Bloque 1 — Claridad y lenguaje (Heurísticas #1, #2 y #6):**
   * *#1 Visibilidad del estado del sistema:* Pantalla de entrega de proyecto final en PDF donde al hacer clic en "Subir" no ocurre ninguna retroalimentación visual (sin spinner ni barra de progreso).
   * *#2 Correspondencia entre el sistema y el mundo real:* Sistema de reserva de salas de biblioteca lleno de jerga técnica y marcas de tiempo UNIX (`NODE_ID`, `TS_START`, `FLAG_BIT_0`, `POST_SALA_NODE`).
   * *#6 Reconocer antes que recordar:* Formulario de inscripción de materias (Paso 2 de 2) que exige recordar de memoria un código numérico de 7 dígitos y el código de aula vistos en el paso anterior, sin listas desplegables ni resumen visible.

2. **Bloque 2 — Seguridad y control (Heurísticas #3, #5 y #9):**
   * *#3 Control y libertad del usuario:* Ventana modal de encuesta docente obligatoria multipaso sin botón de cierre (`X`), sin botón "Cancelar" y sin opción de volver atrás.
   * *#5 Prevención de errores:* Panel de gestión de matrícula que permite elegir fechas pasadas en un selector de citas y coloca un botón destructivo ("Cancelar semestre") junto a "Actualizar datos" sin confirmación previa.
   * *#9 Ayudar a reconocer, diagnosticar y recuperarse de errores:* Formulario de cambio de contraseña institucional que muestra únicamente un código críptico (`Error 422: Validation_Exception at AuthController.php`) sin indicar qué campo falló ni cómo corregirlo.

3. **Bloque 3 — Eficiencia y forma (Heurísticas #4, #7, #8 y #10):**
   * *#4 Consistencia y estándares:* Repositorio de apuntes que usa un icono de papelera (`🗑️`) para "Descargar", pinta de rojo peligro el botón positivo "Guardar cambios" y de verde éxito el botón "Eliminar carpeta".
   * *#7 Flexibilidad y eficiencia de uso:* Gestor bibliográfico de tesis con 150 referencias que obliga a hacer 3 clics individuales por cada fila para etiquetar, sin selección múltiple, acciones en lote ni atajos de teclado.
   * *#8 Diseño estético y minimalista:* Pasarela de pago de derechos de grado saturada de banners parpadeantes, publicidad de cursos, noticias y botones distractores que compiten con el resumen y botón de pago.
   * *#10 Ayuda y documentación:* Formulario de homologación externa de asignaturas que pide términos administrativos complejos ("Código SNIES", "Créditos tipo B") sin *tooltips*, ejemplos de formato ni guía paso a paso.

### Flujo de interacción por pantalla:
1. El estudiante lee una **tarea breve** (ej. *"Intenta subir tu archivo PDF"*).
2. Interactúa libremente con una **pantalla universitaria simulada con un fallo intencional**.
3. Selecciona en una **consola de diagnóstico** cuál de las 10 heurísticas (organizadas en los 3 bloques) se está violando.
4. Recibe retroalimentación inmediata sobre el problema y su impacto UX, y se habilita un **comparador en vivo "Antes (Con fallo) vs. Después (Corregida)"** para experimentar la solución.
5. Al finalizar los 10 casos, obtiene un **informe de desempeño desglosado por cada bloque temático**.

---

## 3. Prompt Listo para Usar en Otra IA

Copia y pega el siguiente bloque de texto en la herramienta de IA que prefieras:

```text
Actúa como un diseñador instruccional experto en UX/UI y desarrollador frontend senior. Necesito construir una aplicación web interactiva llamada "Web Caza Heurísticas" para enseñar las 10 heurísticas de usabilidad de Jakob Nielsen a estudiantes universitarios en un salón de clase.

REQUISITOS TÉCNICOS:
- Entrégalo en un único archivo HTML autocontenido (con CSS usando Tailwind CSS vía CDN y JavaScript vanilla limpio y modular), listo para abrir en cualquier navegador sin instalar dependencias.
- Diseño moderno, limpio, responsivo y de estética académica/tecnológica.

ESTRUCTURA PEDAGÓGICA:
Organiza las 10 heurísticas en 3 bloques temáticos para facilitar su comprensión:
- Bloque 1: Claridad y lenguaje (#1 Visibilidad del estado del sistema, #2 Correspondencia entre el sistema y el mundo real, #6 Reconocer antes que recordar).
- Bloque 2: Seguridad y control (#3 Control y libertad del usuario, #5 Prevención de errores, #9 Ayudar a reconocer, diagnosticar y recuperarse de errores).
- Bloque 3: Eficiencia y forma (#4 Consistencia y estándares, #7 Flexibilidad y eficiencia de uso, #8 Diseño estético y minimalista, #10 Ayuda y documentación).

FUNCIONALIDADES OBLIGATORIAS DE LA APP:
1. Pantalla de bienvenida que explique la dinámica y los 3 bloques temáticos.
2. Un laboratorio práctico con 10 pantallas interactivas simuladas de un campus universitario (una por cada heurística). Cada pantalla debe tener elementos clicables o formularios reales donde el estudiante experimente el fallo de diseño (por ejemplo: un botón de subida sin barra de carga, etiquetas en código UNIX, un modal sin botón de cerrar, botones con colores/iconos invertidos, errores HTTP crípticos, etc.).
3. Una consola de diagnóstico lateral donde el estudiante elija qué heurística se viola en la pantalla actual.
4. Retroalimentación educativa inmediata tras responder, explicando por qué ocurre el fallo y cuál es su impacto en la experiencia de usuario.
5. Un interruptor interactivo "Antes (Con fallo) vs. Después (Corregida)" que se desbloquee tras responder cada caso, permitiendo al estudiante probar en vivo la misma pantalla ya rediseñada correctamente.
6. Barra superior de progreso, marcador de puntaje, modal con guía rápida de los 3 bloques, mapa de navegación entre los 10 retos y una pantalla final con diagnóstico de desempeño desglosado por cada bloque temático.
```