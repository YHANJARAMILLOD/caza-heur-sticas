import './estilos.css';
import QRCode from 'qrcode';
import { api } from './api.js';
import { HEURISTICAS } from './heuristicas.js';
import { esc, $, $$, modal, mmss, aviso } from './ui.js';
import { activarTooltips, barrasHeuristicas, barrasBloques, matrizConfusion, topConfusiones, resumenHeuristicas } from './graficas.js';

const CLAVE_SALAS = 'caza-heuristicas:docente';
const app = document.getElementById('app');
let salas = JSON.parse(localStorage.getItem(CLAVE_SALAS) || '[]');
const guardarSalas = () => localStorage.setItem(CLAVE_SALAS, JSON.stringify(salas));
const urlSala = (c) => `${location.origin}/?sala=${c}`;
let temporizador;
let actual = null; // { codigo, clave }
let datos = null;
let orden = 'aciertos';

function inicio() {
  clearInterval(temporizador);
  actual = null;
  app.innerHTML = `
    <div class="min-h-screen bg-gradient-to-b from-indigo-950 to-slate-100">
      <div class="max-w-5xl mx-auto px-4 py-10 space-y-6">
        <div class="text-white">
          <a href="/" class="text-sm text-indigo-300 hover:text-white">← Vista del estudiante</a>
          <h1 class="text-3xl sm:text-4xl font-black mt-2">Panel docente · Caza<span class="text-amber-400">Heurísticas</span></h1>
          <p class="text-indigo-200">Crea una sala por clase o grupo, proyecta el código y sigue los resultados en vivo.</p>
        </div>
        <div class="grid md:grid-cols-2 gap-5">
          <form class="crear tarjeta p-5 space-y-3" novalidate>
            <h2 class="text-lg font-bold text-slate-900">➕ Crear sala nueva</h2>
            <label class="block"><span class="etiqueta">Nombre de la sala</span><input name="nombre" class="campo" placeholder="Ej.: CátedraTech · Grupo 2 · 3 dic" maxlength="80"></label>
            <label class="block"><span class="etiqueta">Clave de docente</span><input name="clave" type="password" class="campo" autocomplete="new-password" placeholder="Mínimo 4 caracteres"></label>
            <label class="block"><span class="etiqueta">Repite la clave</span><input name="clave2" type="password" class="campo" autocomplete="new-password"></label>
            <p class="text-xs text-slate-500">La clave abre los resultados completos (con correos). No se puede recuperar: anótala.</p>
            <p class="err text-sm text-rose-600"></p>
            <button class="btn-primario w-full">Crear sala</button>
          </form>
          <form class="abrir tarjeta p-5 space-y-3" novalidate>
            <h2 class="text-lg font-bold text-slate-900">🔑 Abrir una sala</h2>
            <label class="block"><span class="etiqueta">Código de la sala</span><input name="codigo" class="campo uppercase font-mono tracking-[0.3em]" maxlength="5" autocomplete="off"></label>
            <label class="block"><span class="etiqueta">Clave de docente</span><input name="clave" type="password" class="campo" autocomplete="current-password"></label>
            <label class="flex items-center gap-2 text-sm"><input type="checkbox" name="recordar" class="size-4" checked> Recordar en este equipo</label>
            <p class="err text-sm text-rose-600"></p>
            <button class="btn-primario w-full">Abrir resultados</button>
          </form>
        </div>
        ${salas.length ? `
          <div class="tarjeta p-5">
            <h2 class="font-bold text-slate-900 mb-3">Tus salas en este equipo</h2>
            <div class="divide-y divide-slate-100">${salas.map((s, i) => `
              <div class="flex items-center gap-3 py-2.5">
                <span class="font-mono font-bold tracking-widest text-indigo-700">${esc(s.codigo)}</span>
                <span class="grow truncate">${esc(s.nombre)}</span>
                <button class="ir btn-sec text-sm py-1.5" data-i="${i}">Abrir</button>
                <button class="olvidar text-slate-400 hover:text-rose-600 px-2" data-i="${i}" title="Olvidar en este equipo">✕</button>
              </div>`).join('')}</div>
          </div>` : ''}
      </div>
    </div>`;
  const fc = $('.crear');
  fc.onsubmit = async (e) => {
    e.preventDefault();
    const err = $('.err', fc);
    if (!fc.nombre.value.trim()) return (err.textContent = 'Ponle un nombre a la sala.');
    if (fc.clave.value.length < 4) return (err.textContent = 'La clave debe tener al menos 4 caracteres.');
    if (fc.clave.value !== fc.clave2.value) return (err.textContent = 'Las claves no coinciden.');
    fc.querySelector('button').disabled = true;
    try {
      const r = await api.crearSala(fc.nombre.value.trim(), fc.clave.value);
      salas = [{ codigo: r.codigo, nombre: r.nombre, clave: fc.clave.value }, ...salas.filter((s) => s.codigo !== r.codigo)];
      guardarSalas();
      await abrirPanel(r.codigo, fc.clave.value);
      proyectar();
    } catch (x) {
      err.textContent = x.message;
      fc.querySelector('button').disabled = false;
    }
  };
  const fa = $('.abrir');
  fa.onsubmit = async (e) => {
    e.preventDefault();
    const codigo = fa.codigo.value.trim().toUpperCase();
    fa.querySelector('button').disabled = true;
    try {
      await abrirPanel(codigo, fa.clave.value, fa.recordar.checked);
    } catch (x) {
      $('.err', fa).textContent = x.message;
      fa.querySelector('button').disabled = false;
    }
  };
  $$('.ir').forEach((b) => (b.onclick = async () => {
    const s = salas[b.dataset.i];
    try { await abrirPanel(s.codigo, s.clave); } catch (x) { aviso(x.message, 'error'); }
  }));
  $$('.olvidar').forEach((b) => (b.onclick = () => { salas.splice(b.dataset.i, 1); guardarSalas(); inicio(); }));
}

async function abrirPanel(codigo, clave, recordar = true) {
  datos = await api.panelDocente(codigo, clave);
  actual = { codigo, clave };
  if (recordar && !salas.some((s) => s.codigo === codigo)) {
    salas.unshift({ codigo, nombre: datos.sala.nombre, clave });
    guardarSalas();
  }
  history.replaceState(null, '', `?sala=${codigo}`);
  pintarPanel();
  clearInterval(temporizador);
  temporizador = setInterval(refrescar, 5000);
}

async function refrescar() {
  if (!actual || document.hidden) return;
  try {
    datos = await api.panelDocente(actual.codigo, actual.clave);
    pintarCuerpo();
    $('#estado-vivo').innerHTML = `<span class="text-emerald-400">●</span> En vivo · ${new Date().toLocaleTimeString('es-CO')}`;
  } catch {
    $('#estado-vivo').innerHTML = '<span class="text-amber-400">●</span> Reintentando…';
  }
}

function pintarPanel() {
  app.innerHTML = `
    <header class="bg-indigo-950 text-white">
      <div class="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center gap-3">
        <button class="volver text-indigo-300 hover:text-white text-sm">← Salas</button>
        <div class="grow min-w-0">
          <div class="text-xs text-indigo-300">Panel docente</div>
          <h1 class="text-xl sm:text-2xl font-black truncate">${esc(datos.sala.nombre)}</h1>
        </div>
        <div class="text-center"><div class="text-[11px] text-indigo-300">Código</div><div class="font-mono font-black text-2xl tracking-[0.25em] text-amber-400">${datos.sala.codigo}</div></div>
        <div class="flex flex-wrap gap-2">
          <button class="proyectar btn bg-amber-400 text-indigo-950 hover:bg-amber-300">📽 Proyectar código</button>
          <a class="btn bg-white/10 hover:bg-white/20 text-white" href="/tablero.html?sala=${datos.sala.codigo}" target="_blank">🏆 Tablero público</a>
          <button class="csv btn bg-white/10 hover:bg-white/20 text-white">⬇ CSV</button>
        </div>
      </div>
      <div class="max-w-7xl mx-auto px-4 pb-2 text-xs text-indigo-300" id="estado-vivo"><span class="text-emerald-400">●</span> En vivo · se actualiza cada 5 s</div>
    </header>
    <main class="max-w-7xl mx-auto px-4 py-5 space-y-5" id="cuerpo"></main>`;
  $('.volver').onclick = inicio;
  $('.proyectar').onclick = proyectar;
  $('.csv').onclick = descargarCsv;
  activarTooltips($('#cuerpo'));
  pintarCuerpo();
}

function estadoAlumno(r) {
  if (r.terminado) return ['Terminó', 'bg-emerald-100 text-emerald-800'];
  const min = (Date.now() - new Date(r.ultima_actividad)) / 60000;
  if (min > 4) return ['Inactivo', 'bg-slate-200 text-slate-600'];
  return ['En curso', 'bg-sky-100 text-sky-800'];
}

function pintarCuerpo() {
  const d = datos;
  const n = d.participantes;
  const prom = n ? d.ranking.reduce((s, r) => s + r.aciertos, 0) / n : 0;
  const resp = d.por_heuristica.reduce((s, h) => s + h.respuestas, 0);
  const tProm = resp ? d.por_heuristica.reduce((s, h) => s + h.segundos_prom * h.respuestas, 0) / resp : 0;
  const hs = resumenHeuristicas(d).filter((h) => h.respuestas);
  const dificil = hs.length ? hs.reduce((a, b) => (b.pct < a.pct ? b : a)) : null;
  const ordenados = [...d.ranking].sort((a, b) =>
    orden === 'nombre' ? a.nombre.localeCompare(b.nombre) : orden === 'progreso' ? b.respondidas - a.respondidas : b.aciertos - a.aciertos || a.segundos - b.segundos);
  $('#cuerpo').innerHTML = `
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-3">
      ${[
        ['Participantes', n, `${d.ranking.filter((r) => estadoAlumno(r)[0] === 'En curso').length} activos ahora`],
        ['Terminaron', `${d.terminados}<span class="text-lg text-slate-400">/${n}</span>`, n ? `${Math.round((d.terminados / n) * 100)} % del grupo` : '—'],
        ['Aciertos promedio', `${prom.toFixed(1)}<span class="text-lg text-slate-400">/10</span>`, 'al primer intento'],
        ['Reto más difícil', dificil ? `#${dificil.id}` : '—', dificil ? `${esc(dificil.nombre)} · ${dificil.pct} %` : 'sin datos aún'],
      ].map(([t, v, s]) => `<div class="tarjeta p-4"><div class="text-sm text-slate-500">${t}</div><div class="text-3xl font-black text-slate-900 tabular-nums">${v}</div><div class="text-xs text-slate-500 truncate">${s}</div></div>`).join('')}
    </section>
    ${n === 0 ? `<div class="tarjeta p-8 text-center space-y-2"><div class="text-4xl">⏳</div><p class="font-semibold">Aún no entra nadie.</p><p class="text-sm text-slate-500">Pulsa «Proyectar código» y pide a los estudiantes que entren a <b>${location.host}</b> con el código <b class="font-mono">${d.sala.codigo}</b>.</p></div>` : `
    <section class="grid lg:grid-cols-[3fr_2fr] gap-5">
      <div class="tarjeta p-5">
        <h2 class="font-bold text-slate-900">Aciertos al primer intento por heurística</h2>
        <p class="text-xs text-slate-500 mb-3">Porcentaje de estudiantes que diagnosticaron bien cada pantalla a la primera. Tiempo promedio por reto: ${mmss(tProm)}.</p>
        ${barrasHeuristicas(d)}
      </div>
      <div class="space-y-5">
        <div class="tarjeta p-5"><h2 class="font-bold text-slate-900 mb-3">Por bloque temático</h2>${barrasBloques(d)}</div>
        <div class="tarjeta p-5"><h2 class="font-bold text-slate-900 mb-3">Confusiones más frecuentes</h2>${topConfusiones(d)}
          <p class="text-xs text-slate-500 mt-3">💬 Buen punto de partida para la discusión del cierre.</p></div>
      </div>
    </section>
    <section class="tarjeta p-5">
      <h2 class="font-bold text-slate-900 mb-3">Matriz de confusión (primer intento)</h2>
      ${matrizConfusion(d)}
    </section>`}
    <section class="tarjeta overflow-hidden">
      <div class="p-5 pb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 class="font-bold text-slate-900">Estudiantes (${n})</h2>
        <label class="text-sm text-slate-600">Ordenar por
          <select class="orden campo w-auto inline-block py-1 ml-1">
            <option value="aciertos" ${orden === 'aciertos' ? 'selected' : ''}>Puntaje</option>
            <option value="nombre" ${orden === 'nombre' ? 'selected' : ''}>Nombre</option>
            <option value="progreso" ${orden === 'progreso' ? 'selected' : ''}>Progreso</option>
          </select></label>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 text-slate-500 text-left"><tr>
            <th class="px-4 py-2">#</th><th class="px-4 py-2">Nombre</th><th class="px-4 py-2">Correo</th><th class="px-4 py-2">Progreso</th>
            <th class="px-4 py-2 text-right">Aciertos</th><th class="px-4 py-2 text-right">Tiempo</th><th class="px-4 py-2">Estado</th></tr></thead>
          <tbody>${ordenados.map((r, i) => {
            const [et, ec] = estadoAlumno(r);
            return `<tr class="border-t border-slate-100">
              <td class="px-4 py-2 text-slate-400 tabular-nums">${i + 1}</td>
              <td class="px-4 py-2 font-semibold">${esc(r.nombre)}</td>
              <td class="px-4 py-2 text-slate-500">${esc(r.correo)}</td>
              <td class="px-4 py-2"><div class="flex items-center gap-2"><div class="w-20 h-2 bg-slate-100 rounded-r"><div class="h-full bg-indigo-600 rounded-r-[4px]" style="width:${r.respondidas * 10}%"></div></div><span class="tabular-nums text-xs text-slate-500">${r.respondidas}/10</span></div></td>
              <td class="px-4 py-2 text-right font-bold tabular-nums">${r.aciertos}</td>
              <td class="px-4 py-2 text-right tabular-nums text-slate-500">${mmss(r.segundos)}</td>
              <td class="px-4 py-2"><span class="rounded-full px-2 py-0.5 text-xs font-semibold ${ec}">${et}</span></td></tr>`;
          }).join('')}</tbody>
        </table>
      </div>
    </section>`;
  $('.orden').onchange = (e) => { orden = e.target.value; pintarCuerpo(); };
}

async function proyectar() {
  const url = urlSala(datos.sala.codigo);
  const qr = await QRCode.toDataURL(url, { width: 520, margin: 1, color: { dark: '#1e1b4b' } });
  modal({
    titulo: `Entra a la sala · ${esc(datos.sala.nombre)}`,
    ancho: 'max-w-4xl',
    cuerpo: `
      <div class="grid md:grid-cols-2 gap-6 items-center text-center md:text-left">
        <img src="${qr}" alt="Código QR para entrar a la sala" class="w-full max-w-sm mx-auto rounded-xl">
        <div class="space-y-5">
          <div><div class="text-slate-500">1. Escanea el QR o abre</div><div class="text-2xl sm:text-3xl font-bold text-indigo-700 break-all">${location.host}</div></div>
          <div><div class="text-slate-500">2. Escribe el código</div><div class="font-mono font-black text-6xl sm:text-7xl tracking-[0.2em] text-slate-900">${datos.sala.codigo}</div></div>
          <div class="text-slate-500">3. Tu nombre completo y tu correo institucional</div>
        </div>
      </div>`,
  });
}

function descargarCsv() {
  const d = datos;
  const porCorreo = {};
  for (const x of d.detalle) (porCorreo[x.correo] ??= {})[x.heuristica] = x;
  const cab = ['nombre', 'correo', 'aciertos_primer_intento', 'respondidas', 'puntaje', 'segundos_total', 'termino',
    ...HEURISTICAS.flatMap((h) => [`h${h.id}_primera_respuesta`, `h${h.id}_correcta`, `h${h.id}_intentos`, `h${h.id}_segundos`])];
  const filas = d.ranking.map((r) => {
    const det = porCorreo[r.correo] || {};
    return [r.nombre, r.correo, r.aciertos, r.respondidas, r.aciertos * 100, r.segundos, r.terminado ? 'si' : 'no',
      ...HEURISTICAS.flatMap((h) => {
        const x = det[h.id];
        return x ? [x.primera_respuesta, x.correcta ? 'si' : 'no', x.intentos, x.segundos] : ['', '', '', ''];
      })];
  });
  const csv = [cab, ...filas].map((f) => f.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `caza-heuristicas-${d.sala.codigo}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// Inicio: si la URL trae ?sala= y está guardada en este equipo, se abre directo
const c = new URLSearchParams(location.search).get('sala')?.toUpperCase();
const guardada = salas.find((s) => s.codigo === c);
if (guardada) abrirPanel(guardada.codigo, guardada.clave).catch(inicio);
else inicio();
document.addEventListener('visibilitychange', () => !document.hidden && refrescar());
