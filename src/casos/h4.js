import { encabezado } from './comun.js';

const ARCHIVOS = [
  ['Parcial 2 - solucionario.pdf', '1,8 MB'],
  ['Clase 14 - integrales impropias.pdf', '3,1 MB'],
  ['Taller 5 - series.docx', '420 KB'],
  ['Resumen para el final.pdf', '960 KB'],
];
const COMPARTIDOS = [['Guía de laboratorio Física', 'Laura M.'], ['Apuntes Álgebra Lineal', 'Grupo de estudio']];

export default {
  heuristica: 4,
  titulo: 'Repositorio de apuntes',
  url: 'apuntes.campusdemo.edu/carpetas/calculo',
  tarea: 'Cambia el nombre de la carpeta a «Cálculo Integral 2026-2», guarda los cambios y descarga el «Parcial 2 - solucionario».',
  pista: 'Mira los iconos y colores de los botones. ¿Significan lo que normalmente significan en otras aplicaciones? ¿Y dentro de esta misma pantalla?',
  feedback: {
    problema: 'Se rompen convenciones universales: la papelera 🗑️ sirve para «Descargar», el botón positivo «Guardar cambios» es rojo (color de peligro) y «Eliminar carpeta» es verde (color de éxito). Además, la misma papelera significa «Quitar» en otra sección de la misma pantalla.',
    impacto: 'El estudiante duda antes de cada clic o, peor, actúa según el estándar que conoce y borra lo que quería guardar. Tiene que reaprender la interfaz en vez de usar lo que ya sabe de otras aplicaciones.',
    solucion: 'Icono de descarga ⬇ con texto, la papelera solo para eliminar, verde/azul para acciones positivas y rojo para destructivas. La eliminación pide confirmación y se puede deshacer.',
  },
  montar(el, modo, ctx) {
    const ok = modo === 'corregida';
    const pintar = (eliminada = false) => {
      el.innerHTML = `
        ${encabezado('Repositorio de apuntes')}
        <div class="p-5 sm:p-6 space-y-5">
          ${eliminada ? `
            <div class="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center space-y-3">
              <div class="text-3xl">🗂️</div><p class="font-semibold text-rose-800">La carpeta y sus 4 archivos fueron eliminados.</p>
              <button class="restaurar btn-sec text-sm">Restaurar (simulación)</button></div>` : `
          <div class="flex flex-wrap items-end gap-2 justify-between">
            <label class="grow max-w-sm"><span class="etiqueta">Nombre de la carpeta</span><input class="campo nombre" value="Calculo integral"></label>
            <div class="flex gap-2">
              ${ok
                ? `<button class="guardar btn-primario">Guardar cambios</button><button class="eliminar btn border border-rose-300 text-rose-700 hover:bg-rose-50">🗑 Eliminar carpeta</button>`
                : `<button class="guardar btn bg-rose-600 text-white">Guardar cambios</button><button class="eliminar btn bg-emerald-600 text-white">Eliminar carpeta</button>`}
            </div>
          </div>
          <div class="rounded-xl border border-slate-200 divide-y divide-slate-100">
            ${ARCHIVOS.map(([n, t]) => `
              <div class="flex items-center gap-3 px-4 py-2.5">
                <span>📄</span><span class="grow text-sm">${n}</span><span class="text-xs text-slate-400 hidden sm:block">${t}</span>
                ${ok ? `<button class="desc btn-sec text-sm py-1.5" data-n="${n}">⬇ Descargar</button>` : `<button class="desc rounded-lg px-2 py-1 hover:bg-slate-100" data-n="${n}" title="Descargar">🗑️</button>`}
              </div>`).join('')}
          </div>
          <div>
            <h4 class="text-sm font-bold text-slate-500 mb-2">Compartidos conmigo</h4>
            <div class="rounded-xl border border-slate-200 divide-y divide-slate-100 comp">
              ${COMPARTIDOS.map(([n, d]) => `
                <div class="flex items-center gap-3 px-4 py-2.5">
                  <span>📁</span><span class="grow text-sm">${n} <span class="text-xs text-slate-400">· ${d}</span></span>
                  ${ok ? '<button class="quitar text-sm text-rose-700 hover:bg-rose-50 rounded-lg px-2 py-1">🗑 Quitar</button>' : '<button class="quitar rounded-lg px-2 py-1 hover:bg-slate-100" title="Quitar">🗑️</button>'}
                </div>`).join('')}
            </div>
          </div>`}
        </div>`;
      const q = (s) => el.querySelector(s);
      q('.restaurar')?.addEventListener('click', () => pintar(false));
      if (eliminada) return;
      q('.guardar').onclick = () => ctx.aviso(`Guardado: «${q('.nombre').value}»`, 'ok');
      el.querySelectorAll('.desc').forEach((b) => (b.onclick = () => ctx.aviso(`⬇ Descargando «${b.dataset.n}»…`, 'info')));
      el.querySelectorAll('.quitar').forEach((b) => (b.onclick = () => { b.parentElement.remove(); ctx.aviso('Quitado de tu lista', 'info'); }));
      q('.eliminar').onclick = () => {
        if (!ok) return pintar(true);
        const capa = document.createElement('div');
        capa.className = 'absolute inset-0 z-30 bg-slate-950/60 flex items-center justify-center p-4';
        capa.innerHTML = `<div class="bg-white rounded-2xl p-5 max-w-sm space-y-3 shadow-2xl">
          <h4 class="font-bold text-lg">¿Eliminar la carpeta y sus 4 archivos?</h4>
          <p class="text-sm text-slate-600">Irá a la papelera durante 30 días; después se borra definitivamente.</p>
          <div class="flex justify-end gap-2"><button class="no btn-sec">Cancelar</button><button class="si btn bg-rose-600 text-white">Eliminar</button></div></div>`;
        el.appendChild(capa);
        capa.querySelector('.no').onclick = () => capa.remove();
        capa.querySelector('.si').onclick = () => { capa.remove(); pintar(true); };
      };
    };
    pintar();
  },
};
