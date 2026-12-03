import { encabezado } from './comun.js';

const AUTORES = ['Nielsen, J.', 'Norman, D.', 'Krug, S.', 'Cooper, A.', 'Shneiderman, B.', 'Preece, J.', 'Tidwell, J.', 'Rogers, Y.', 'Lidwell, W.', 'Hassan, Y.', 'Sharp, H.', 'Garrett, J. J.'];
const TEMAS = ['usabilidad en apps móviles', 'diseño centrado en el usuario', 'evaluación heurística', 'accesibilidad web', 'arquitectura de información', 'pruebas con usuarios', 'diseño de interacción', 'carga cognitiva', 'interfaces conversacionales', 'experiencia de usuario en educación'];
const REFS = Array.from({ length: 150 }, (_, i) => ({
  id: i,
  autor: AUTORES[(i * 7) % AUTORES.length],
  anio: 2014 + ((i * 5 + 3) % 11),
  titulo: `Estudio sobre ${TEMAS[(i * 3) % TEMAS.length]} (${i + 1})`,
}));
const META = REFS.filter((r) => r.anio === 2020).length;

export default {
  heuristica: 7,
  titulo: 'Gestor bibliográfico de la tesis',
  url: 'tesis.campusdemo.edu/bibliografia',
  tarea: `Etiqueta como «Marco teórico» todas las referencias del año 2020 (son ${META}, entre 150).`,
  pista: 'Cuenta los clics que te toma etiquetar dos o tres referencias. ¿Hay alguna forma de hacerlo a varias a la vez o de ir más rápido?',
  feedback: {
    problema: 'Para etiquetar cada referencia hay que hacer 3 clics (⋯ → Etiquetar → Marco teórico), una por una, sin filtro por año, sin selección múltiple, sin acciones en lote ni atajos de teclado.',
    impacto: `Etiquetar ${META} referencias exige más de ${META * 3} clics y buscar a ojo en una lista de 150. Es lento, cansa y provoca errores (saltarse una fila, etiquetar la equivocada). El usuario experto no tiene cómo ir más rápido.`,
    solucion: 'Filtro por año, casillas para selección múltiple (Mayús+clic para rangos), «Seleccionar todo lo filtrado» y una acción en lote con atajo de teclado (E). La misma tarea toma unos 4 clics.',
  },
  montar(el, modo, ctx) {
    const ok = modo === 'corregida';
    const etiq = new Set();
    const sel = new Set();
    let clics = 0;
    let filtro = '';
    let ultimo = null;
    el.innerHTML = `
      ${encabezado('Mi tesis · Bibliografía (150 referencias)')}
      <div class="p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap gap-3 items-center text-sm">
          <span class="rounded-full bg-slate-100 px-3 py-1">🖱️ Clics: <b class="clics">0</b></span>
          <span class="rounded-full bg-indigo-50 text-indigo-800 px-3 py-1">2020 etiquetadas: <b class="progreso">0</b>/${META}</span>
        </div>
        ${ok ? `
          <div class="flex flex-wrap gap-2 items-center rounded-xl bg-slate-50 border border-slate-200 p-2">
            <select class="campo w-auto anio py-1.5"><option value="">Todos los años</option>${[...new Set(REFS.map((r) => r.anio))].sort().map((a) => `<option>${a}</option>`).join('')}</select>
            <label class="flex items-center gap-2 text-sm px-2"><input type="checkbox" class="todas size-4"> Seleccionar todo lo visible</label>
            <button class="lote btn-primario text-sm py-1.5" disabled>Etiquetar selección como «Marco teórico» <kbd class="ml-1 rounded bg-white/20 px-1.5 text-xs">E</kbd></button>
          </div>
          <p class="text-xs text-slate-500">Consejo: Mayús + clic selecciona un rango de filas.</p>` : ''}
        <div class="lista max-h-80 overflow-auto rounded-xl border border-slate-200 divide-y divide-slate-100"></div>
      </div>`;
    const q = (s) => el.querySelector(s);
    el.addEventListener('click', () => { clics++; q('.clics').textContent = clics; }, true);
    const visibles = () => REFS.filter((r) => !filtro || r.anio == filtro);
    const actualizar = () => {
      q('.progreso').textContent = REFS.filter((r) => r.anio === 2020 && etiq.has(r.id)).length;
      if (ok) {
        q('.lote').disabled = sel.size === 0;
        q('.lote').firstChild.textContent = `Etiquetar ${sel.size || ''} seleccionadas como «Marco teórico» `;
      }
    };
    const chip = (r) => (etiq.has(r.id) ? '<span class="rounded-full bg-emerald-100 text-emerald-800 text-xs px-2 py-0.5 shrink-0">Marco teórico</span>' : '');
    const pintar = () => {
      q('.lista').innerHTML = visibles().map((r) => `
        <div class="fila flex items-center gap-3 px-3 py-2 text-sm relative" data-id="${r.id}">
          ${ok ? `<input type="checkbox" class="chk size-4 shrink-0" ${sel.has(r.id) ? 'checked' : ''}>` : ''}
          <span class="w-10 text-slate-400 shrink-0">${r.anio}</span>
          <span class="grow min-w-0 truncate"><b class="font-medium">${r.autor}</b> ${r.titulo}</span>
          ${chip(r)}
          ${ok ? '' : '<button class="mas rounded-lg px-2 hover:bg-slate-100 shrink-0" aria-label="Más opciones">⋯</button>'}
        </div>`).join('');
    };
    pintar();
    if (!ok) {
      q('.lista').addEventListener('click', (e) => {
        const fila = e.target.closest('.fila');
        if (!fila) return;
        const id = +fila.dataset.id;
        el.querySelectorAll('.menu').forEach((m) => m !== e.target.closest('.menu') && m.remove());
        if (e.target.closest('.mas')) {
          fila.insertAdjacentHTML('beforeend', `<div class="menu absolute right-10 top-1 z-10 bg-white border border-slate-200 rounded-lg shadow-lg text-sm py-1 w-40">
            <button class="op-etq block w-full text-left px-3 py-1.5 hover:bg-slate-100">Etiquetar…</button>
            <button class="block w-full text-left px-3 py-1.5 hover:bg-slate-100">Copiar cita</button></div>`);
        } else if (e.target.closest('.op-etq')) {
          e.target.closest('.menu').innerHTML = ['Marco teórico', 'Metodología', 'Antecedentes'].map((t) => `<button class="op-tag block w-full text-left px-3 py-1.5 hover:bg-slate-100">${t}</button>`).join('');
        } else if (e.target.closest('.op-tag')) {
          if (e.target.textContent === 'Marco teórico') etiq.add(id);
          pintar();
          actualizar();
        }
      });
      return;
    }
    q('.anio').onchange = (e) => { filtro = e.target.value; sel.clear(); q('.todas').checked = false; pintar(); actualizar(); };
    q('.todas').onchange = (e) => { visibles().forEach((r) => (e.target.checked ? sel.add(r.id) : sel.delete(r.id))); pintar(); actualizar(); };
    q('.lista').addEventListener('click', (e) => {
      const fila = e.target.closest('.fila');
      if (!fila) return;
      const id = +fila.dataset.id;
      const vis = visibles().map((r) => r.id);
      const marcar = !sel.has(id);
      if (e.shiftKey && ultimo !== null) {
        const [a, b] = [vis.indexOf(ultimo), vis.indexOf(id)].sort((x, y) => x - y);
        vis.slice(a, b + 1).forEach((x) => sel.add(x));
      } else marcar ? sel.add(id) : sel.delete(id);
      ultimo = id;
      pintar();
      actualizar();
    });
    const aplicar = () => {
      if (!sel.size) return;
      const n = sel.size;
      sel.forEach((id) => etiq.add(id));
      sel.clear();
      q('.todas').checked = false;
      pintar();
      actualizar();
      ctx.aviso(`${n} referencias etiquetadas como «Marco teórico»`, 'ok');
    };
    q('.lote').onclick = aplicar;
    const tecla = (e) => {
      if ((e.key === 'e' || e.key === 'E') && el.isConnected && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName || '')) aplicar();
    };
    document.addEventListener('keydown', tecla);
    ctx.alLimpiar(() => document.removeEventListener('keydown', tecla));
  },
};
