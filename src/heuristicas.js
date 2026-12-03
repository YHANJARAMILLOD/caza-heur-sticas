export const HEURISTICAS = [
  { id: 1, nombre: 'Visibilidad del estado del sistema', resumen: 'El sistema siempre informa qué está pasando, con respuesta visible y a tiempo.', bloque: 1 },
  { id: 2, nombre: 'Correspondencia entre el sistema y el mundo real', resumen: 'Habla el idioma del usuario: palabras, conceptos y orden que le resultan familiares.', bloque: 1 },
  { id: 3, nombre: 'Control y libertad del usuario', resumen: 'Salidas claras para cancelar, deshacer o volver atrás sin quedar atrapado.', bloque: 2 },
  { id: 4, nombre: 'Consistencia y estándares', resumen: 'Mismos iconos, colores y palabras significan lo mismo; respeta las convenciones.', bloque: 3 },
  { id: 5, nombre: 'Prevención de errores', resumen: 'Evita que el error ocurra: restricciones, valores seguros y confirmaciones.', bloque: 2 },
  { id: 6, nombre: 'Reconocer antes que recordar', resumen: 'Opciones y datos a la vista; no obliga a memorizar entre pantallas.', bloque: 1 },
  { id: 7, nombre: 'Flexibilidad y eficiencia de uso', resumen: 'Atajos, filtros y acciones en lote para ir rápido en tareas repetitivas.', bloque: 3 },
  { id: 8, nombre: 'Diseño estético y minimalista', resumen: 'Sin información irrelevante que compita con lo que importa.', bloque: 3 },
  { id: 9, nombre: 'Ayudar a reconocer, diagnosticar y recuperarse de errores', resumen: 'Mensajes de error claros: qué falló, dónde y cómo arreglarlo.', bloque: 2 },
  { id: 10, nombre: 'Ayuda y documentación', resumen: 'Ayuda fácil de encontrar, con ejemplos y pasos concretos para la tarea.', bloque: 3 },
];

export const BLOQUES = [
  { id: 1, nombre: 'Claridad y lenguaje', ids: [1, 2, 6], color: 'sky', idea: '¿Entiendo qué pasa y qué me piden?' },
  { id: 2, nombre: 'Seguridad y control', ids: [3, 5, 9], color: 'amber', idea: '¿Puedo actuar sin miedo a equivocarme?' },
  { id: 3, nombre: 'Eficiencia y forma', ids: [4, 7, 8, 10], color: 'violet', idea: '¿Es rápido, coherente y sin ruido?' },
];

export const heuristica = (id) => HEURISTICAS.find((h) => h.id === id);
export const bloqueDe = (id) => BLOQUES.find((b) => b.ids.includes(id));
export const PUNTOS_POR_ACIERTO = 100;
