import './estilos.css';
import { api } from './api.js';
import { esc, mmss } from './ui.js';
import { activarTooltips, barrasHeuristicas, barrasBloques } from './graficas.js';

const app = document.getElementById('app');
const codigo = (new URLSearchParams(location.search).get('sala') || '').toUpperCase();
const medallas = ['🥇', '🥈', '🥉'];

function pedirCodigo(msg = '') {
  app.innerHTML = `
    <div class="min-h-screen grid place-items-center bg-indigo-950 p-4">
      <form class="tarjeta p-6 w-full max-w-sm space-y-3">
        <h1 class="text-xl font-black">🏆 Tablero de la sala</h1>
        <label class="block"><span class="etiqueta">Código de la sala</span><input name="c" class="campo uppercase font-mono tracking-[0.3em]" maxlength="5"></label>
        <p class="text-sm text-rose-600">${esc(msg)}</p>
        <button class="btn-primario w-full">Ver tablero</button>
      </form>
    </div>`;
  app.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    location.search = `?sala=${encodeURIComponent(e.target.c.value.trim().toUpperCase())}`;
  };
}

function pintar(d) {
  const top = d.ranking.filter((r) => r.respondidas > 0);
  app.innerHTML = `
    <div class="min-h-screen bg-slate-100">
      <header class="bg-indigo-950 text-white">
        <div class="max-w-6xl mx-auto px-4 py-5 flex flex-wrap items-center gap-4 justify-between">
          <div><div class="text-sm text-indigo-300">Caza<span class="text-amber-400">Heurísticas</span> · Tablero</div>
            <h1 class="text-2xl sm:text-3xl font-black">${esc(d.sala.nombre)}</h1></div>
          <div class="flex gap-4 text-center">
            <div><div class="text-3xl font-black text-amber-400 tabular-nums">${d.participantes}</div><div class="text-xs text-indigo-300">participantes</div></div>
            <div><div class="text-3xl font-black text-amber-400 tabular-nums">${d.terminados}</div><div class="text-xs text-indigo-300">terminaron</div></div>
            <div><div class="font-mono text-3xl font-black tracking-widest">${d.sala.codigo}</div><div class="text-xs text-indigo-300">código</div></div>
          </div>
        </div>
      </header>
      <main class="max-w-6xl mx-auto px-4 py-6 grid lg:grid-cols-[2fr_3fr] gap-5 items-start">
        <section class="tarjeta overflow-hidden">
          <h2 class="font-bold text-slate-900 p-5 pb-2">Ranking</h2>
          <p class="px-5 text-xs text-slate-500 mb-2">Aciertos al primer intento; si hay empate, gana quien tardó menos.</p>
          ${top.length ? `<ol class="divide-y divide-slate-100">${top.map((r, i) => `
            <li class="flex items-center gap-3 px-5 py-2.5 ${i < 3 ? 'bg-amber-50/60' : ''}">
              <span class="w-8 text-center ${i < 3 ? 'text-2xl' : 'text-slate-400 font-semibold tabular-nums'}">${medallas[i] || i + 1}</span>
              <span class="grow min-w-0"><span class="font-semibold truncate block">${esc(r.nombre)}</span>
                <span class="text-xs text-slate-500">${r.respondidas}/10 retos · ${mmss(r.segundos)}${r.terminado ? ' · ✓ terminó' : ''}</span></span>
              <span class="text-right"><b class="text-xl tabular-nums">${r.aciertos * 100}</b><span class="block text-xs text-slate-500">${r.aciertos} aciertos</span></span>
            </li>`).join('')}</ol>` : '<p class="p-5 text-sm text-slate-500">Todavía nadie ha respondido.</p>'}
        </section>
        <div class="space-y-5">
          <section class="tarjeta p-5"><h2 class="font-bold text-slate-900 mb-3">¿Cómo le fue al grupo por bloque?</h2>${barrasBloques(d)}</section>
          <section class="tarjeta p-5"><h2 class="font-bold text-slate-900">Aciertos por heurística</h2>
            <p class="text-xs text-slate-500 mb-3">Porcentaje del grupo que acertó al primer intento.</p>${barrasHeuristicas(d)}</section>
        </div>
      </main>
      <p class="text-center text-xs text-slate-400 pb-6">Se actualiza cada 5 segundos · <a class="underline" href="/">Volver a la actividad</a></p>
    </div>`;
}

async function cargar() {
  try {
    pintar(await api.tablero(codigo));
  } catch (e) {
    if (!app.innerHTML) pedirCodigo(e.message);
  }
}

if (!codigo) pedirCodigo();
else {
  activarTooltips(app);
  cargar();
  setInterval(() => !document.hidden && cargar(), 5000);
}
