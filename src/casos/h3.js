import { encabezado } from './comun.js';

const PREGUNTAS = [
  '¿El docente explicó con claridad los temas del curso?',
  '¿Las evaluaciones correspondieron a lo visto en clase?',
  '¿El docente respondió las dudas oportunamente?',
  '¿El material del curso fue útil?',
  '¿Recomendarías este curso a otros estudiantes?',
];
const NOTAS = [['Cálculo Integral', '4,1'], ['Física Mecánica', '3,6'], ['Programación Orientada a Objetos', '4,7'], ['Inglés IV', '4,4']];

export default {
  heuristica: 3,
  titulo: 'Consulta de notas finales',
  url: 'sia.campusdemo.edu/notas',
  tarea: 'Solo quieres mirar rápido tu nota final de Cálculo Integral. Pulsa «Ver notas finales».',
  pista: 'Cuando aparece la ventana, intenta salir de ella sin contestar. ¿Qué opciones tienes para irte o volver atrás?',
  feedback: {
    problema: 'La encuesta se abre como una ventana obligatoria sin botón de cerrar (✕), sin «Cancelar», sin «Responder más tarde» y sin «Atrás». La tecla Esc y el clic fuera de la ventana tampoco funcionan.',
    impacto: 'El estudiante queda atrapado en un flujo que no eligió. Responde al azar para salir (y las respuestas de la encuesta pierden valor), o abandona la plataforma frustrado.',
    solucion: 'La ventana tiene ✕, «Responder más tarde» y «Atrás»; Esc la cierra; las respuestas se guardan como borrador. Las notas siguen visibles con un recordatorio amable de la encuesta pendiente.',
  },
  montar(el, modo, ctx) {
    const resp = {};
    let i = 0;
    let pendiente = false;
    el.innerHTML = `
      ${encabezado('Mis calificaciones · Periodo 2026-2')}
      <div class="p-5 sm:p-6 space-y-4 contenido">
        <div class="aviso-pend"></div>
        <div class="notas text-sm text-slate-500">Tus notas finales del periodo ya fueron publicadas.</div>
        <button class="ver btn-primario">Ver notas finales</button>
      </div>`;
    const mostrarNotas = () => {
      el.querySelector('.notas').innerHTML = `
        <div class="rounded-xl border border-slate-200 overflow-hidden">${NOTAS.map(([m, n]) => `
          <div class="flex justify-between px-4 py-2.5 border-b border-slate-100 last:border-0 text-slate-800"><span>${m}</span><b>${n}</b></div>`).join('')}</div>`;
      el.querySelector('.ver').remove();
      if (pendiente)
        el.querySelector('.aviso-pend').innerHTML = `
          <div class="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm flex justify-between gap-3 items-center">
            <span>📝 Tienes una evaluación docente pendiente (hasta el 15 de diciembre).</span>
            <button class="retomar text-amber-800 font-semibold underline shrink-0">Responder</button></div>`;
      el.querySelector('.retomar')?.addEventListener('click', abrir);
    };
    let capa;
    const cerrar = (guardar) => {
      capa.remove();
      document.removeEventListener('keydown', teclas);
      if (guardar) {
        pendiente = true;
        ctx.aviso('Guardamos tus respuestas. Puedes terminar la encuesta luego.', 'info');
        if (el.querySelector('.ver')) mostrarNotas();
      }
    };
    const teclas = (e) => {
      if (e.key !== 'Escape') return;
      if (modo === 'corregida') cerrar(true);
      else capa?.querySelector('.ventana')?.classList.add('sacudir');
    };
    const pintar = () => {
      const p = PREGUNTAS[i];
      const ultima = i === PREGUNTAS.length - 1;
      capa.querySelector('.ventana').innerHTML = `
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="text-xs font-semibold text-indigo-600 uppercase">Evaluación docente obligatoria</div>
            <div class="text-sm text-slate-500">Pregunta ${i + 1} de ${PREGUNTAS.length}</div>
          </div>
          ${modo === 'corregida' ? '<button class="x text-slate-500 hover:bg-slate-100 rounded-lg px-2 text-xl" aria-label="Cerrar">✕</button>' : ''}
        </div>
        ${modo === 'corregida' ? `<div class="h-1.5 bg-slate-200 rounded-full mt-3"><div class="h-full bg-indigo-600 rounded-full" style="width:${((i + 1) / PREGUNTAS.length) * 100}%"></div></div>` : ''}
        <p class="font-semibold text-slate-900 my-4">${p}</p>
        <div class="flex gap-2 justify-between">${[1, 2, 3, 4, 5].map((v) => `
          <label class="flex-1 text-center cursor-pointer rounded-lg border border-slate-300 py-2 has-checked:bg-indigo-600 has-checked:text-white has-checked:border-indigo-600">
            <input type="radio" name="v" value="${v}" class="sr-only" ${resp[i] == v ? 'checked' : ''}>${v}</label>`).join('')}</div>
        <div class="flex justify-between text-xs text-slate-400 mt-1"><span>Muy en desacuerdo</span><span>Muy de acuerdo</span></div>
        <div class="flex items-center justify-between gap-2 mt-5 flex-wrap">
          ${modo === 'corregida' ? `<div class="flex gap-2"><button class="atras btn-fantasma text-sm" ${i === 0 ? 'disabled' : ''}>← Atrás</button><button class="luego btn-fantasma text-sm">Responder más tarde</button></div>` : '<span></span>'}
          <button class="sig btn-primario" ${resp[i] ? '' : 'disabled'}>${ultima ? 'Enviar' : 'Siguiente'}</button>
        </div>`;
      const v = capa.querySelector('.ventana');
      v.querySelectorAll('input').forEach((r) => (r.onchange = () => { resp[i] = r.value; v.querySelector('.sig').disabled = false; }));
      v.querySelector('.sig').onclick = () => {
        if (ultima) {
          capa.remove();
          document.removeEventListener('keydown', teclas);
          pendiente = false;
          ctx.aviso('Gracias por responder la evaluación.', 'ok');
          if (el.querySelector('.ver')) mostrarNotas();
          el.querySelector('.aviso-pend').innerHTML = '';
          return;
        }
        i++;
        pintar();
      };
      v.querySelector('.x')?.addEventListener('click', () => cerrar(true));
      v.querySelector('.luego')?.addEventListener('click', () => cerrar(true));
      v.querySelector('.atras')?.addEventListener('click', () => { i--; pintar(); });
    };
    const abrir = () => {
      capa = document.createElement('div');
      capa.className = 'absolute inset-0 z-30 bg-slate-950/60 flex items-center justify-center p-4';
      capa.innerHTML = '<div class="ventana bg-white rounded-2xl shadow-2xl p-5 w-full max-w-md"></div>';
      capa.onclick = (e) => {
        if (e.target !== capa) return;
        if (modo === 'corregida') cerrar(true);
        else capa.querySelector('.ventana').classList.remove('sacudir'), void capa.offsetWidth, capa.querySelector('.ventana').classList.add('sacudir');
      };
      el.appendChild(capa);
      document.addEventListener('keydown', teclas);
      ctx.alLimpiar(() => document.removeEventListener('keydown', teclas));
      pintar();
    };
    el.querySelector('.ver').onclick = abrir;
  },
};
