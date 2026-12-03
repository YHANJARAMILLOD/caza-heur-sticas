import { HEURISTICAS, BLOQUES, heuristica } from './heuristicas.js';
import { esc, mmss } from './ui.js';

// Tooltip único para todas las gráficas (hover en escritorio, toque en celular)
let tip;
export function activarTooltips(raiz = document) {
  if (!tip) {
    tip = document.createElement('div');
    tip.className = 'fixed z-[70] pointer-events-none rounded-lg bg-slate-900 text-white text-xs px-3 py-2 shadow-xl max-w-64 hidden';
    document.body.appendChild(tip);
  }
  const mostrar = (e) => {
    const t = e.target.closest('[data-tip]');
    if (!t) return tip.classList.add('hidden');
    tip.innerHTML = t.dataset.tip;
    tip.classList.remove('hidden');
    const x = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8);
    const y = e.clientY + 14 + tip.offsetHeight > innerHeight ? e.clientY - tip.offsetHeight - 10 : e.clientY + 14;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  };
  raiz.addEventListener('pointermove', mostrar);
  raiz.addEventListener('pointerdown', mostrar);
  raiz.addEventListener('pointerleave', () => tip.classList.add('hidden'));
}

const pct = (a, n) => (n ? Math.round((a / n) * 100) : 0);

export function resumenHeuristicas(d) {
  return HEURISTICAS.map((h) => {
    const x = d.por_heuristica.find((p) => p.heuristica === h.id) || { respuestas: 0, aciertos: 0, segundos_prom: 0, intentos_prom: 0 };
    return { ...h, ...x, pct: pct(x.aciertos, x.respuestas) };
  });
}

// Barras horizontales de un solo tono: % de aciertos al primer intento por heurística
export function barrasHeuristicas(d) {
  const filas = resumenHeuristicas(d);
  return `<div class="space-y-1.5">${filas.map((h) => `
    <div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_3rem] items-center gap-3 text-sm py-0.5 rounded hover:bg-slate-50"
      data-tip="<b>#${h.id} ${esc(h.nombre)}</b><br>${h.aciertos} de ${h.respuestas} acertaron al primer intento (${h.pct} %)<br>Tiempo promedio: ${mmss(h.segundos_prom)} · Intentos promedio: ${h.intentos_prom || 0}">
      <span class="truncate text-slate-700"><b>#${h.id}</b> ${esc(h.nombre)}</span>
      <div class="h-4 bg-slate-100 rounded-r">${h.respuestas ? `<div class="h-full bg-indigo-600 rounded-r-[4px]" style="width:${Math.max(h.pct, 1)}%"></div>` : ''}</div>
      <span class="text-right tabular-nums text-slate-900 font-semibold">${h.respuestas ? h.pct + ' %' : '—'}</span>
    </div>`).join('')}</div>`;
}

export function barrasBloques(d) {
  const filas = resumenHeuristicas(d);
  return `<div class="space-y-3">${BLOQUES.map((b) => {
    const hs = filas.filter((h) => b.ids.includes(h.id));
    const a = hs.reduce((s, h) => s + h.aciertos, 0);
    const n = hs.reduce((s, h) => s + h.respuestas, 0);
    return `<div data-tip="<b>Bloque ${b.id} · ${b.nombre}</b><br>${a} de ${n} respuestas correctas al primer intento">
      <div class="flex justify-between text-sm mb-1"><span class="text-slate-700"><b>Bloque ${b.id}</b> · ${b.nombre}</span><b class="tabular-nums">${n ? pct(a, n) + ' %' : '—'}</b></div>
      <div class="h-4 bg-slate-100 rounded-r">${n ? `<div class="h-full bg-indigo-600 rounded-r-[4px]" style="width:${Math.max(pct(a, n), 1)}%"></div>` : ''}</div>
    </div>`;
  }).join('')}</div>`;
}

// Matriz de confusión: fila = heurística real, columna = lo que respondieron primero
export function matrizConfusion(d) {
  const totales = {};
  const celdas = {};
  for (const c of d.confusion) {
    totales[c.heuristica] = (totales[c.heuristica] || 0) + c.n;
    celdas[`${c.heuristica}-${c.respuesta}`] = c.n;
  }
  const ids = HEURISTICAS.map((h) => h.id);
  // Escala secuencial de un solo tono (índigo), de claro a oscuro
  const tono = (f) => (f === 0 ? '#f8fafc' : ['#e0e7ff', '#c7d2fe', '#a5b4fc', '#818cf8', '#6366f1', '#4f46e5', '#3730a3'][Math.min(6, Math.floor(f * 7))]);
  return `
    <div class="overflow-x-auto">
      <table class="text-xs border-separate" style="border-spacing:2px">
        <thead><tr><th class="text-left font-normal text-slate-500 pr-2 align-bottom">Real ↓ · Respondieron →</th>${ids.map((i) => `<th class="w-9 font-semibold text-slate-600">#${i}</th>`).join('')}<th class="pl-2 font-normal text-slate-500">n</th></tr></thead>
        <tbody>${ids.map((r) => `
          <tr><th class="text-left font-semibold text-slate-700 pr-2 whitespace-nowrap">#${r} <span class="font-normal text-slate-500 hidden sm:inline">${esc(heuristica(r).nombre.slice(0, 28))}${heuristica(r).nombre.length > 28 ? '…' : ''}</span></th>
          ${ids.map((c) => {
            const n = celdas[`${r}-${c}`] || 0;
            const f = totales[r] ? n / totales[r] : 0;
            const diag = r === c;
            return `<td class="w-9 h-8 text-center rounded tabular-nums ${diag ? 'outline-2 outline-emerald-500 -outline-offset-2' : ''}" style="background:${tono(f)};color:${f > 0.5 ? '#fff' : '#1e293b'}"
              data-tip="${n ? `<b>${n} de ${totales[r]}</b> (${Math.round(f * 100)} %) que vieron <b>#${r} ${esc(heuristica(r).nombre)}</b> respondieron <b>#${c} ${esc(heuristica(c).nombre)}</b>${diag ? ' ✓ correcto' : ''}` : 'Nadie'}">${n || ''}</td>`;
          }).join('')}
          <td class="pl-2 text-slate-500 tabular-nums">${totales[r] || 0}</td></tr>`).join('')}
        </tbody>
      </table>
      <p class="text-xs text-slate-500 mt-2">La diagonal (borde verde) son los aciertos. Las celdas oscuras fuera de ella son las confusiones del grupo. Cada fila se colorea según su propio total.</p>
    </div>`;
}

export function topConfusiones(d, n = 5) {
  const lista = d.confusion.filter((c) => c.heuristica !== c.respuesta).sort((a, b) => b.n - a.n).slice(0, n);
  if (!lista.length) return '<p class="text-sm text-slate-500">Todavía no hay confusiones registradas.</p>';
  return `<ol class="space-y-2">${lista.map((c) => `
    <li class="text-sm flex gap-3 items-start"><span class="shrink-0 rounded-full bg-slate-900 text-white text-xs font-bold px-2 py-0.5 tabular-nums">${c.n}</span>
      <span>Confundieron <b>#${c.heuristica} ${esc(heuristica(c.heuristica).nombre)}</b> con <b>#${c.respuesta} ${esc(heuristica(c.respuesta).nombre)}</b></span></li>`).join('')}</ol>`;
}
