import { encabezado } from './comun.js';

const MATERIAS = [
  { nombre: 'Interacción Humano-Computador', codigo: '2016701', grupo: '2', aula: '401-203', horario: 'Mar y Jue 10:00–12:00' },
  { nombre: 'Bases de Datos II', codigo: '2025984', grupo: '1', aula: '453-112', horario: 'Lun y Mié 14:00–16:00' },
  { nombre: 'Arquitectura de Software', codigo: '2016375', grupo: '3', aula: '225-301', horario: 'Vie 08:00–12:00' },
];

export default {
  heuristica: 6,
  titulo: 'Inscripción de materias',
  url: 'sia.campusdemo.edu/inscripcion',
  tarea: 'Inscribe «Interacción Humano-Computador»: selecciónala en el paso 1 y confirma la inscripción en el paso 2.',
  pista: 'En el paso 2, ¿la pantalla te muestra lo que elegiste o depende de lo que logres acordarte?',
  feedback: {
    problema: 'El paso 2 obliga a escribir de memoria un código de 7 dígitos y el código del aula que solo se mostraron en el paso anterior. No hay resumen, lista desplegable ni autocompletado.',
    impacto: 'La memoria de trabajo es limitada: el estudiante se equivoca de dígito, tiene que devolverse, apuntar en un papel o abrir otra pestaña. Aumentan los errores y el tiempo de inscripción en un proceso que ya es estresante.',
    solucion: 'El paso 2 muestra una tarjeta con la materia elegida (nombre, código, grupo, aula y horario). Los datos ya vienen llenos y se puede cambiar la selección con un solo clic, sin recordar nada.',
  },
  montar(el, modo, ctx) {
    let elegida = null;
    const paso1 = () => {
      el.innerHTML = `
        ${encabezado('Inscripción de asignaturas · 2027-1')}
        <div class="p-5 sm:p-6 space-y-4">
          <div class="text-sm font-semibold text-indigo-600">Paso 1 de 2 · Elige la asignatura</div>
          <div class="overflow-x-auto rounded-xl border border-slate-200">
            <table class="w-full text-sm">
              <thead class="bg-slate-50 text-slate-500 text-left"><tr><th class="p-2.5"></th><th class="p-2.5">Asignatura</th><th class="p-2.5">Código</th><th class="p-2.5">Grupo</th><th class="p-2.5">Aula</th></tr></thead>
              <tbody>${MATERIAS.map((m, i) => `
                <tr class="border-t border-slate-100 hover:bg-indigo-50/50 cursor-pointer" data-i="${i}">
                  <td class="p-2.5"><input type="radio" name="mat" value="${i}" ${elegida === m ? 'checked' : ''}></td>
                  <td class="p-2.5 font-medium">${m.nombre}</td><td class="p-2.5 font-mono">${m.codigo}</td>
                  <td class="p-2.5">${m.grupo}</td><td class="p-2.5 font-mono">${m.aula}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
          <button class="seguir btn-primario" ${elegida ? '' : 'disabled'}>Continuar al paso 2 →</button>
        </div>`;
      el.querySelectorAll('tbody tr').forEach((tr) => {
        tr.onclick = () => {
          tr.querySelector('input').checked = true;
          elegida = MATERIAS[tr.dataset.i];
          el.querySelector('.seguir').disabled = false;
        };
      });
      el.querySelector('.seguir').onclick = paso2;
    };
    const exito = () => {
      el.querySelector('.resultado').innerHTML = `<div class="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm">✅ Quedaste inscrito en <b>${elegida.nombre}</b> (grupo ${elegida.grupo}).</div>`;
      ctx.aviso('Inscripción confirmada', 'ok');
    };
    const paso2 = () => {
      if (modo === 'fallo') {
        el.innerHTML = `
          ${encabezado('Inscripción de asignaturas · 2027-1')}
          <div class="p-5 sm:p-6 space-y-4">
            <div class="text-sm font-semibold text-indigo-600">Paso 2 de 2 · Confirmación</div>
            <p class="text-sm text-slate-600">Para confirmar, ingresa los datos de la asignatura seleccionada.</p>
            <div class="grid sm:grid-cols-2 gap-4">
              <label><span class="etiqueta">Código de asignatura (7 dígitos)</span><input class="campo cod font-mono" inputmode="numeric" maxlength="7"></label>
              <label><span class="etiqueta">Código de aula</span><input class="campo aula font-mono"></label>
            </div>
            <div class="flex gap-2 flex-wrap"><button class="volver btn-sec">← Volver al paso 1</button><button class="confirmar btn-primario">Confirmar inscripción</button></div>
            <div class="resultado"></div>
          </div>`;
        el.querySelector('.volver').onclick = paso1;
        el.querySelector('.confirmar').onclick = () => {
          const ok = el.querySelector('.cod').value.trim() === elegida.codigo && el.querySelector('.aula').value.trim() === elegida.aula;
          if (ok) return exito();
          el.querySelector('.resultado').innerHTML = `<p class="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">Los datos no coinciden con la asignatura seleccionada.</p>`;
        };
        return;
      }
      el.innerHTML = `
        ${encabezado('Inscripción de asignaturas · 2027-1')}
        <div class="p-5 sm:p-6 space-y-4">
          <div class="text-sm font-semibold text-indigo-600">Paso 2 de 2 · Revisa y confirma</div>
          <div class="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
            <div class="flex justify-between gap-2"><b class="text-lg text-slate-900">${elegida.nombre}</b><button class="volver text-sm text-indigo-700 underline shrink-0">Cambiar</button></div>
            <dl class="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-sm">
              <div><dt class="text-slate-500 text-xs">Código</dt><dd class="font-mono">${elegida.codigo}</dd></div>
              <div><dt class="text-slate-500 text-xs">Grupo</dt><dd>${elegida.grupo}</dd></div>
              <div><dt class="text-slate-500 text-xs">Aula</dt><dd class="font-mono">${elegida.aula}</dd></div>
              <div><dt class="text-slate-500 text-xs">Horario</dt><dd>${elegida.horario}</dd></div>
            </dl>
          </div>
          <button class="confirmar btn-primario">Confirmar inscripción</button>
          <div class="resultado"></div>
        </div>`;
      el.querySelector('.volver').onclick = paso1;
      el.querySelector('.confirmar').onclick = exito;
    };
    paso1();
  },
};
