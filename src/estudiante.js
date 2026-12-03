import './estilos.css';
import { api } from './api.js';
import { HEURISTICAS, BLOQUES, heuristica, bloqueDe, PUNTOS_POR_ACIERTO } from './heuristicas.js';
import { CASOS, casoPorHeuristica } from './casos/index.js';
import { esc, crear, $, $$, aviso, modal, mmss, barajar } from './ui.js';

const CLAVE = 'caza-heuristicas:v1';
const app = document.getElementById('app');

// Clases completas (Tailwind solo genera las que ve escritas)
const COLOR = {
  sky: { chip: 'bg-sky-100 text-sky-800', borde: 'border-sky-300', barra: 'bg-sky-500', suave: 'bg-sky-50' },
  amber: { chip: 'bg-amber-100 text-amber-800', borde: 'border-amber-300', barra: 'bg-amber-500', suave: 'bg-amber-50' },
  violet: { chip: 'bg-violet-100 text-violet-800', borde: 'border-violet-300', barra: 'bg-violet-500', suave: 'bg-violet-50' },
};

// ---------- Estado ----------
let E = cargar();
function cargar() {
  try { return JSON.parse(localStorage.getItem(CLAVE)) || null; } catch { return null; }
}
function guardar() { localStorage.setItem(CLAVE, JSON.stringify(E)); }
function nuevoEstado({ modo, token = null, sala = null, nombre = '', correo = '' }) {
  return {
    modo, token, sala, nombre, correo,
    orden: barajar(CASOS.map((c) => c.heuristica), (correo || 'practica') + (sala?.codigo || '')),
    actual: 0,
    casos: {},
    pendientes: [],
    terminado: false,
  };
}
const estadoCaso = (h) => (E.casos[h] ??= { intentos: [], resuelta: false, revelada: false, interactuo: false, inicio: null, segundos: null });
const cerrado = (c) => c.resuelta || c.revelada;
const aciertos = () => E.orden.filter((h) => E.casos[h]?.intentos[0] === h).length;
const cerrados = () => E.orden.filter((h) => E.casos[h] && cerrado(E.casos[h])).length;

// ---------- Envío con cola (el wifi del salón puede fallar) ----------
let enviando = false;
async function vaciarCola() {
  if (enviando || E?.modo !== 'sala' || !E.pendientes.length) return;
  enviando = true;
  try {
    while (E.pendientes.length) {
      const p = E.pendientes[0];
      if (p.tipo === 'fin') await api.terminar(E.token);
      else await api.responder(E.token, p.h, p.r, p.s);
      E.pendientes.shift();
      guardar();
    }
  } catch {
    // Se reintenta solo más tarde
  } finally {
    enviando = false;
    pintarConexion();
  }
}
function encolar(p) {
  if (E.modo !== 'sala') return;
  E.pendientes.push(p);
  guardar();
  vaciarCola();
}
setInterval(vaciarCola, 8000);
addEventListener('online', vaciarCola);
function pintarConexion() {
  const n = $('#conexion');
  if (!n) return;
  const pend = E?.pendientes?.length || 0;
  n.innerHTML = E?.modo !== 'sala' ? '<span class="text-slate-400">Modo práctica</span>'
    : pend ? `<span class="text-amber-600">⏳ ${pend} por enviar</span>` : '<span class="text-emerald-600">● Guardado</span>';
}

// ---------- Bienvenida ----------
function pantallaBienvenida() {
  const params = new URLSearchParams(location.search);
  const codigo = (params.get('sala') || '').toUpperCase();
  app.innerHTML = `
    <div class="min-h-screen bg-gradient-to-b from-indigo-950 via-indigo-900 to-slate-100">
      <div class="max-w-5xl mx-auto px-4 py-8 sm:py-14 grid lg:grid-cols-[1.2fr_1fr] gap-8 items-start">
        <section class="text-white space-y-6">
          <div class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-indigo-100">🎯 Actividad de seguimiento #2 · CátedraTech</div>
          <h1 class="text-4xl sm:text-5xl font-black leading-tight">Web Caza<br><span class="text-amber-400">Heurísticas</span></h1>
          <p class="text-indigo-100 text-lg max-w-xl">Vas a usar 10 pantallas de un campus universitario simulado. Cada una tiene un fallo de usabilidad escondido. Tu misión: <b class="text-white">vivirlo, diagnosticarlo y ver cómo se corrige.</b></p>
          <ol class="grid sm:grid-cols-2 gap-3 text-sm">
            ${[
              ['🧪', 'Haz la tarea', 'Lee la tarea e intenta cumplirla en la pantalla simulada.'],
              ['🔎', 'Diagnostica', 'En la consola, elige cuál de las 10 heurísticas se viola.'],
              ['💡', 'Entiende', 'Recibe la explicación: por qué falla y a quién afecta.'],
              ['🔁', 'Compara', 'Activa «Después» y prueba la misma pantalla ya corregida.'],
            ].map(([i, t, d], n) => `
              <li class="rounded-xl bg-white/10 p-3"><div class="font-bold">${i} ${n + 1}. ${t}</div><div class="text-indigo-200">${d}</div></li>`).join('')}
          </ol>
          <p class="text-sm text-indigo-200">Puntaje: <b class="text-white">${PUNTOS_POR_ACIERTO} puntos</b> por cada diagnóstico correcto <b class="text-white">al primer intento</b>. Si fallas, puedes volver a intentar para aprender, pero ese reto ya no suma.</p>
        </section>
        <section class="tarjeta p-5 sm:p-6 space-y-4">
          <h2 class="text-xl font-bold text-slate-900">Entra a la sala</h2>
          <form class="space-y-3 unirse" novalidate>
            <label class="block"><span class="etiqueta">Código de la sala</span>
              <input name="codigo" class="campo uppercase tracking-[0.3em] font-mono text-lg" maxlength="5" autocomplete="off" value="${esc(codigo)}" placeholder="ABCDE" required></label>
            <p class="nombre-sala text-sm text-indigo-700 -mt-1"></p>
            <label class="block"><span class="etiqueta">Nombre completo</span>
              <input name="nombre" class="campo" autocomplete="name" required></label>
            <label class="block"><span class="etiqueta">Correo institucional</span>
              <input name="correo" type="email" class="campo" autocomplete="email" inputmode="email" required></label>
            <p class="error text-sm text-rose-600"></p>
            <button class="btn-primario w-full py-3">Entrar y empezar</button>
          </form>
          <p class="text-xs text-slate-500">Tu nombre y tu puntaje aparecerán en el tablero de la sala. Tu correo solo lo ve el docente.</p>
          <div class="border-t border-slate-200 pt-3 text-center">
            <button class="practicar text-sm text-slate-600 underline">Practicar sin sala (no se guarda nada)</button>
          </div>
        </section>
      </div>
      <section class="max-w-5xl mx-auto px-4 pb-12">
        <h2 class="font-bold text-slate-900 mb-3">Las 10 heurísticas, en 3 bloques</h2>
        <div class="grid md:grid-cols-3 gap-4">${tarjetasBloques()}</div>
      </section>
    </div>`;
  const f = $('.unirse');
  const verSala = async () => {
    const c = f.codigo.value.trim().toUpperCase();
    $('.nombre-sala').textContent = '';
    if (c.length !== 5) return;
    try {
      const s = await api.infoSala(c);
      $('.nombre-sala').textContent = s ? `✓ ${s.nombre}` : 'No encontramos esa sala. Revisa el código.';
    } catch { /* sin conexión: se valida al entrar */ }
  };
  f.codigo.addEventListener('input', verSala);
  if (codigo) verSala();
  f.onsubmit = async (e) => {
    e.preventDefault();
    const b = f.querySelector('button');
    $('.error').textContent = '';
    const datos = { codigo: f.codigo.value.trim().toUpperCase(), nombre: f.nombre.value.trim(), correo: f.correo.value.trim().toLowerCase() };
    if (datos.codigo.length !== 5) return ($('.error').textContent = 'El código de la sala tiene 5 caracteres.');
    if (datos.nombre.length < 2) return ($('.error').textContent = 'Escribe tu nombre completo.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(datos.correo)) return ($('.error').textContent = 'Escribe un correo válido.');
    b.disabled = true;
    b.textContent = 'Entrando…';
    try {
      const r = await api.unirse(datos.codigo, datos.nombre, datos.correo);
      E = nuevoEstado({ modo: 'sala', token: r.token, sala: r.sala, nombre: r.nombre, correo: r.correo });
      // Si ya había empezado en otro dispositivo, se recupera lo que respondió
      for (const x of r.respuestas) {
        const c = estadoCaso(x.heuristica);
        c.intentos = [x.primera_respuesta];
        c.segundos = x.segundos;
        c.interactuo = true;
        if (x.resuelta) { c.resuelta = true; if (x.primera_respuesta !== x.heuristica) c.intentos.push(x.heuristica); }
      }
      E.terminado = r.terminado;
      const sig = E.orden.findIndex((h) => !cerrado(estadoCaso(h)));
      E.actual = sig === -1 ? 0 : sig;
      guardar();
      history.replaceState(null, '', location.pathname);
      E.terminado ? pantallaInforme() : pantallaLab();
    } catch (err) {
      $('.error').textContent = err.message;
      b.disabled = false;
      b.textContent = 'Entrar y empezar';
    }
  };
  $('.practicar').onclick = () => {
    E = nuevoEstado({ modo: 'practica' });
    guardar();
    pantallaLab();
  };
}

function tarjetasBloques() {
  return BLOQUES.map((b) => `
    <div class="tarjeta p-4 border-t-4 ${COLOR[b.color].borde}">
      <div class="text-xs font-bold uppercase tracking-wide ${COLOR[b.color].chip} inline-block rounded-full px-2 py-0.5">Bloque ${b.id}</div>
      <h3 class="font-bold text-slate-900 mt-2">${b.nombre}</h3>
      <p class="text-sm text-slate-500 mb-2">${b.idea}</p>
      <ul class="space-y-1.5 text-sm">${b.ids.map((id) => `<li><b>#${id}</b> ${heuristica(id).nombre}</li>`).join('')}</ul>
    </div>`).join('');
}

// ---------- Laboratorio ----------
let limpiezas = [];
let vista = 'fallo';
let seleccion = null;

function pantallaLab() {
  vista = 'fallo';
  seleccion = null;
  app.innerHTML = `
    <header class="sticky top-0 z-30 bg-indigo-950 text-white shadow">
      <div class="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center gap-3">
        <div class="font-black leading-none shrink-0">Caza<span class="text-amber-400">Heurísticas</span></div>
        <div class="grow min-w-0">
          <div class="flex justify-between text-[11px] text-indigo-200 mb-1"><span class="truncate">${E.modo === 'sala' ? `Sala ${esc(E.sala.codigo)} · ${esc(E.nombre)}` : 'Modo práctica'}</span><span><b class="txt-prog text-white">0</b>/10</span></div>
          <div class="h-2 bg-white/15 rounded-full overflow-hidden"><div class="barra-prog h-full bg-amber-400 rounded-full transition-all" style="width:0%"></div></div>
        </div>
        <div class="text-right shrink-0"><div class="text-[11px] text-indigo-200">Puntaje</div><div class="txt-puntaje font-black text-amber-400 text-lg leading-none">0</div></div>
        <button class="btn-mapa rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-2 text-sm" title="Mapa de retos">🗺<span class="hidden sm:inline"> Mapa</span></button>
        <button class="btn-guia rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-2 text-sm" title="Guía rápida">📘<span class="hidden sm:inline"> Guía</span></button>
      </div>
    </header>
    <div class="max-w-7xl mx-auto px-3 sm:px-4 py-4 grid lg:grid-cols-[minmax(0,1fr)_400px] gap-4 items-start pb-28 lg:pb-6">
      <main class="space-y-3 min-w-0" id="zona-caso"></main>
      <aside class="consola bg-white lg:rounded-2xl lg:border lg:border-slate-200 lg:shadow-sm lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] overflow-auto" id="consola"></aside>
    </div>
    <div class="fondo-consola fixed inset-0 bg-slate-950/50 z-30 hidden lg:hidden"></div>
    <div class="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur border-t border-slate-200 p-3 flex gap-2">
      <button class="abrir-consola btn-primario grow py-3">🔎 Diagnosticar</button>
    </div>
    <footer class="max-w-7xl mx-auto px-4 pb-24 lg:pb-6 flex justify-between text-xs text-slate-500">
      <span id="conexion"></span>
      <button class="salir underline">Salir</button>
    </footer>`;
  $('.btn-mapa').onclick = abrirMapa;
  $('.btn-guia').onclick = abrirGuia;
  $('.abrir-consola').onclick = () => abrirConsola(true);
  $('.fondo-consola').onclick = () => abrirConsola(false);
  $('.salir').onclick = salir;
  pintarCaso();
  pintarConexion();
  vaciarCola();
}

function abrirConsola(si) {
  $('#consola')?.classList.toggle('abierta', si);
  $('.fondo-consola')?.classList.toggle('hidden', !si);
}

function salir() {
  const pend = E?.pendientes?.length;
  if (pend && !confirm(`Tienes ${pend} respuesta(s) sin enviar. Si sales ahora se perderán. ¿Salir de todas formas?`)) return;
  if (!pend && !confirm('¿Salir? Podrás volver a entrar con el mismo código y correo para continuar.')) return;
  localStorage.removeItem(CLAVE);
  E = null;
  pantallaBienvenida();
}

function actualizarCabecera() {
  const n = cerrados();
  $('.txt-prog').textContent = n;
  $('.barra-prog').style.width = n * 10 + '%';
  $('.txt-puntaje').textContent = aciertos() * PUNTOS_POR_ACIERTO;
}

function pintarCaso() {
  limpiezas.forEach((f) => f());
  limpiezas = [];
  const h = E.orden[E.actual];
  const caso = casoPorHeuristica(h);
  const c = estadoCaso(h);
  c.inicio ??= Date.now();
  guardar();
  const desbloqueado = cerrado(c);
  if (!desbloqueado) vista = 'fallo';
  $('#zona-caso').innerHTML = `
    <div class="tarjeta p-4 sm:p-5">
      <div class="flex items-center justify-between gap-2">
        <div class="text-xs font-bold uppercase tracking-wide text-indigo-600">Reto ${E.actual + 1} de 10</div>
        <div class="flex gap-1">
          <button class="ant btn-fantasma px-2 py-1 text-sm" ${E.actual === 0 ? 'disabled' : ''} aria-label="Reto anterior">←</button>
          <button class="sig btn-fantasma px-2 py-1 text-sm" ${E.actual === 9 ? 'disabled' : ''} aria-label="Reto siguiente">→</button>
        </div>
      </div>
      <h2 class="text-xl sm:text-2xl font-black text-slate-900">${caso.titulo}</h2>
      <div class="mt-3 rounded-xl bg-amber-50 border border-amber-200 p-3 flex gap-3">
        <span class="text-xl">🎯</span><p class="text-slate-800"><b>Tu tarea:</b> ${caso.tarea}</p>
      </div>
    </div>
    <div class="flex items-center justify-between gap-3 flex-wrap">
      <div class="inline-flex rounded-xl bg-slate-200 p-1 text-sm font-semibold" role="tablist">
        <button class="v-fallo rounded-lg px-3 py-1.5" role="tab">Antes · con fallo</button>
        <button class="v-corr rounded-lg px-3 py-1.5 disabled:opacity-50" role="tab" ${desbloqueado ? '' : 'disabled'}>${desbloqueado ? '' : '🔒 '}Después · corregida</button>
      </div>
      <span class="text-xs text-slate-500">${desbloqueado ? 'Cambia entre las dos versiones y compáralas.' : 'La versión corregida se desbloquea al diagnosticar.'}</span>
    </div>
    <div class="marco-sim ${vista === 'corregida' ? 'ring-4 ring-emerald-300' : ''}">
      <div class="barra-nav"><span class="flex gap-1"><i class="size-2.5 rounded-full bg-rose-400"></i><i class="size-2.5 rounded-full bg-amber-400"></i><i class="size-2.5 rounded-full bg-emerald-400"></i></span>
        <span class="grow truncate rounded bg-white px-2 py-0.5 font-mono">🔒 ${caso.url}</span>
        <span class="shrink-0 rounded px-1.5 py-0.5 font-bold ${vista === 'corregida' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}">${vista === 'corregida' ? 'CORREGIDA' : 'CON FALLO'}</span></div>
      <div class="sim"></div>
    </div>
    <button class="reiniciar text-xs text-slate-500 underline">↺ Reiniciar esta pantalla</button>`;
  const tabs = { fallo: $('.v-fallo'), corregida: $('.v-corr') };
  tabs[vista].classList.add('bg-white', 'shadow', 'text-slate-900');
  tabs.fallo.onclick = () => { vista = 'fallo'; pintarCaso(); };
  tabs.corregida.onclick = () => { vista = 'corregida'; pintarCaso(); };
  $('.ant').onclick = () => irA(E.actual - 1);
  $('.sig').onclick = () => irA(E.actual + 1);
  $('.reiniciar').onclick = () => pintarCaso();
  const sim = $('.sim');
  const marcar = () => {
    if (!c.interactuo) { c.interactuo = true; guardar(); pintarConsola(); }
  };
  sim.addEventListener('pointerdown', marcar);
  sim.addEventListener('keydown', marcar);
  caso.montar(sim, vista, {
    aviso: (m, t) => aviso(m, t, $('.marco-sim')),
    alLimpiar: (f) => limpiezas.push(f),
  });
  pintarConsola();
  actualizarCabecera();
}

function irA(i) {
  if (i < 0 || i > 9) return;
  E.actual = i;
  seleccion = null;
  vista = 'fallo';
  guardar();
  pintarCaso();
  scrollTo({ top: 0, behavior: 'smooth' });
}

function pintarConsola() {
  const h = E.orden[E.actual];
  const caso = casoPorHeuristica(h);
  const c = estadoCaso(h);
  const fin = cerrado(c);
  const con = $('#consola');
  const errados = new Set(c.intentos.filter((x) => x !== h));
  let cabeza = '';
  if (!c.interactuo && !fin)
    cabeza = `<div class="rounded-xl bg-slate-100 p-3 text-sm text-slate-600">👆 Primero intenta la tarea en la pantalla simulada. La consola se activa cuando interactúes con ella.</div>`;
  else if (!fin && c.intentos.length) {
    const ult = heuristica(c.intentos.at(-1));
    cabeza = `<div class="rounded-xl bg-rose-50 border border-rose-200 p-3 text-sm space-y-1">
      <b class="text-rose-700">✗ No es «#${ult.id} ${ult.nombre}».</b>
      <p class="text-slate-700"><b>Pista:</b> ${caso.pista}</p>
      ${c.intentos.length === 1 ? '<p class="text-xs text-slate-500">Este reto ya no suma puntos, pero sigue intentando: así se aprende.</p>' : ''}
    </div>`;
  }
  if (fin) {
    con.innerHTML = retro(h, caso, c);
  } else {
    con.innerHTML = `
      <div class="sticky top-0 bg-white z-10 border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div><h2 class="font-black text-slate-900">🔎 Consola de diagnóstico</h2><p class="text-xs text-slate-500">¿Qué heurística se viola en esta pantalla?</p></div>
        <button class="cerrar-consola lg:hidden text-xl text-slate-500 px-2" aria-label="Cerrar">✕</button>
      </div>
      <div class="p-4 space-y-4">
        ${cabeza}
        ${BLOQUES.map((b) => `
          <fieldset class="space-y-1.5">
            <legend class="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">Bloque ${b.id} · ${b.nombre}</legend>
            ${b.ids.map((id) => {
              const x = heuristica(id);
              const mal = errados.has(id);
              return `<button class="opcion w-full text-left rounded-xl border px-3 py-2 transition ${mal ? 'border-rose-200 bg-rose-50 text-rose-400 line-through' : seleccion === id ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200' : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'} disabled:cursor-not-allowed" data-id="${id}" ${!c.interactuo || mal ? 'disabled' : ''}>
                <div class="text-sm font-semibold ${mal ? '' : 'text-slate-900'}">#${id} ${x.nombre}</div>
                <div class="text-xs ${mal ? '' : 'text-slate-500'}">${x.resumen}</div>
              </button>`;
            }).join('')}
          </fieldset>`).join('')}
        <div class="sticky bottom-0 bg-white pt-2 pb-1 space-y-2">
          <button class="confirmar btn-primario w-full py-3" ${seleccion && c.interactuo ? '' : 'disabled'}>${seleccion ? `Confirmar: #${seleccion}` : 'Elige una heurística'}</button>
          ${c.intentos.length >= 2 ? '<button class="revelar btn-fantasma w-full text-sm">Me rindo: ver la respuesta</button>' : ''}
        </div>
      </div>`;
    $$('.opcion', con).forEach((b) => (b.onclick = () => { seleccion = +b.dataset.id; pintarConsola(); }));
    $('.confirmar', con).onclick = () => diagnosticar(h, seleccion);
    $('.revelar', con)?.addEventListener('click', () => { c.revelada = true; guardar(); pintarConsola(); refrescarTabs(); });
  }
  $('.cerrar-consola', con)?.addEventListener('click', () => abrirConsola(false));
  $$('.ir-sig', con).forEach((b) => (b.onclick = siguiente));
  $('.probar', con)?.addEventListener('click', () => { vista = 'corregida'; abrirConsola(false); pintarCaso(); });
  $('.informe', con)?.addEventListener('click', terminar);
}

function refrescarTabs() {
  const t = $('.v-corr');
  if (t) { t.disabled = false; t.textContent = 'Después · corregida'; }
  actualizarCabecera();
}

function diagnosticar(h, r) {
  const c = estadoCaso(h);
  if (!r || cerrado(c)) return;
  const primero = c.intentos.length === 0;
  if (primero) c.segundos = Math.round((Date.now() - c.inicio) / 1000);
  c.intentos.push(r);
  if (r === h) c.resuelta = true;
  seleccion = null;
  guardar();
  encolar({ h, r, s: c.segundos });
  if (r === h && primero) aviso(`¡Correcto! +${PUNTOS_POR_ACIERTO}`, 'ok');
  pintarConsola();
  if (c.resuelta) refrescarTabs();
  $('#consola').scrollTop = 0;
  abrirConsola(true);
}

function retro(h, caso, c) {
  const x = heuristica(h);
  const b = bloqueDe(h);
  const primera = c.intentos[0] === h;
  const todos = cerrados() === 10;
  const banner = primera
    ? `<div class="rounded-xl bg-emerald-600 text-white p-3"><b>✓ ¡Correcto al primer intento!</b> +${PUNTOS_POR_ACIERTO} puntos</div>`
    : c.resuelta
      ? `<div class="rounded-xl bg-amber-100 text-amber-900 p-3"><b>✓ Lo encontraste en el intento ${c.intentos.length}.</b> Este reto no suma, pero ya lo dominas.</div>`
      : `<div class="rounded-xl bg-slate-200 text-slate-800 p-3"><b>Esta era la respuesta.</b> Léela con calma y prueba la versión corregida.</div>`;
  return `
    <div class="sticky top-0 bg-white z-10 border-b border-slate-200 px-4 py-3 flex items-center justify-between">
      <h2 class="font-black text-slate-900">💡 Diagnóstico</h2>
      <button class="cerrar-consola lg:hidden text-xl text-slate-500 px-2" aria-label="Cerrar">✕</button>
    </div>
    <div class="p-4 space-y-4">
      ${banner}
      <div>
        <span class="text-xs font-bold rounded-full px-2 py-0.5 ${COLOR[b.color].chip}">Bloque ${b.id} · ${b.nombre}</span>
        <h3 class="text-lg font-black text-slate-900 mt-1">#${x.id} ${x.nombre}</h3>
        <p class="text-sm text-slate-500">${x.resumen}</p>
      </div>
      <div class="space-y-3 text-sm">
        <div><div class="font-bold text-rose-700">⚠ Qué falla</div><p>${caso.feedback.problema}</p></div>
        <div><div class="font-bold text-amber-700">👤 Impacto en la experiencia</div><p>${caso.feedback.impacto}</p></div>
        <div><div class="font-bold text-emerald-700">🛠 Cómo se corrigió</div><p>${caso.feedback.solucion}</p></div>
      </div>
      <div class="grid gap-2">
        ${vista === 'fallo' ? '<button class="probar btn-sec w-full">🔁 Probar la versión corregida</button>' : ''}
        ${todos ? '<button class="informe btn-primario w-full py-3">📊 Ver mi informe final</button>' : '<button class="ir-sig btn-primario w-full py-3">Siguiente reto →</button>'}
      </div>
    </div>`;
}

function siguiente() {
  abrirConsola(false);
  const pend = E.orden.findIndex((h, i) => i > E.actual && !cerrado(estadoCaso(h)));
  const cualquiera = E.orden.findIndex((h) => !cerrado(estadoCaso(h)));
  irA(pend !== -1 ? pend : cualquiera !== -1 ? cualquiera : Math.min(E.actual + 1, 9));
}

function abrirMapa() {
  const cuerpo = crear(`<div class="grid grid-cols-2 sm:grid-cols-5 gap-2"></div>`);
  E.orden.forEach((h, i) => {
    const c = E.casos[h];
    const estado = !c || !c.intentos.length ? (c?.revelada ? 'rev' : 'pend') : c.intentos[0] === h ? 'ok' : cerrado(c) ? 'medio' : 'mal';
    const est = { pend: ['⬜', 'Pendiente', 'border-slate-200'], ok: ['✅', 'A la primera', 'border-emerald-300 bg-emerald-50'], medio: ['🟡', 'Con intentos', 'border-amber-300 bg-amber-50'], mal: ['🔴', 'En curso', 'border-rose-300 bg-rose-50'], rev: ['👁', 'Revelada', 'border-slate-300 bg-slate-50'] }[c?.revelada && c.intentos[0] !== h ? 'rev' : estado];
    const b = crear(`<button class="rounded-xl border-2 p-3 text-left hover:shadow ${est[2]} ${i === E.actual ? 'ring-2 ring-indigo-500' : ''}">
      <div class="text-xs text-slate-500">Reto ${i + 1}</div><div class="font-semibold text-sm text-slate-900 leading-tight">${casoPorHeuristica(h).titulo}</div>
      <div class="text-xs mt-1">${est[0]} ${est[1]}</div></button>`);
    b.onclick = () => { m.cerrar(); irA(i); };
    cuerpo.appendChild(b);
  });
  const m = modal({ titulo: '🗺 Mapa de retos', cuerpo });
}

function abrirGuia() {
  modal({
    titulo: '📘 Guía rápida: 10 heurísticas en 3 bloques',
    ancho: 'max-w-4xl',
    cuerpo: `<p class="text-sm text-slate-600 mb-4">Jakob Nielsen propuso 10 principios generales para evaluar interfaces. Aquí están agrupados en 3 preguntas que puedes hacerte frente a cualquier pantalla.</p>
      <div class="grid md:grid-cols-3 gap-4">${BLOQUES.map((b) => `
        <div class="rounded-xl border-t-4 ${COLOR[b.color].borde} ${COLOR[b.color].suave} p-3">
          <h3 class="font-bold">Bloque ${b.id} · ${b.nombre}</h3><p class="text-sm italic text-slate-600 mb-2">${b.idea}</p>
          ${b.ids.map((id) => `<div class="mb-2"><b class="text-sm">#${id} ${heuristica(id).nombre}</b><p class="text-xs text-slate-600">${heuristica(id).resumen}</p></div>`).join('')}
        </div>`).join('')}</div>`,
  });
}

// ---------- Informe final ----------
function terminar() {
  if (!E.terminado) {
    E.terminado = true;
    guardar();
    encolar({ tipo: 'fin' });
  }
  abrirConsola(false);
  pantallaInforme();
}

function pantallaInforme() {
  limpiezas.forEach((f) => f());
  limpiezas = [];
  const ok = aciertos();
  const tiempo = E.orden.reduce((s, h) => s + (E.casos[h]?.segundos || 0), 0);
  const mensaje = ok >= 9 ? '¡Cazador experto! 🏆' : ok >= 7 ? '¡Muy buen ojo! 🎯' : ok >= 5 ? 'Vas por buen camino 💪' : 'Buen comienzo: repasa los bloques 📘';
  app.innerHTML = `
    <div class="min-h-screen bg-gradient-to-b from-indigo-950 to-slate-100 pb-12">
      <div class="max-w-4xl mx-auto px-4 pt-8 space-y-5">
        <div class="text-center text-white space-y-2">
          <div class="text-sm text-indigo-200">${E.modo === 'sala' ? `Sala ${esc(E.sala.codigo)} · ${esc(E.nombre)}` : 'Modo práctica'}</div>
          <h1 class="text-3xl sm:text-4xl font-black">${mensaje}</h1>
          <div class="flex justify-center gap-3 sm:gap-6 pt-2">
            ${[['Puntaje', ok * PUNTOS_POR_ACIERTO], ['Aciertos al 1.er intento', `${ok}/10`], ['Tiempo de diagnóstico', mmss(tiempo)]].map(([t, v]) => `
              <div class="rounded-2xl bg-white/10 px-4 py-3 min-w-24"><div class="text-2xl sm:text-3xl font-black text-amber-400">${v}</div><div class="text-xs text-indigo-200">${t}</div></div>`).join('')}
          </div>
          <p class="text-xs text-indigo-300 pt-1" id="conexion"></p>
        </div>
        <div class="tarjeta p-5">
          <h2 class="font-bold text-slate-900 mb-3">Tu desempeño por bloque</h2>
          <div class="space-y-4">${BLOQUES.map((b) => {
            const n = b.ids.filter((id) => E.casos[id]?.intentos[0] === id).length;
            return `<div>
              <div class="flex justify-between text-sm mb-1"><b>Bloque ${b.id} · ${b.nombre}</b><span>${n}/${b.ids.length}</span></div>
              <div class="h-3 bg-slate-200 rounded-full overflow-hidden"><div class="h-full ${COLOR[b.color].barra} rounded-full" style="width:${(n / b.ids.length) * 100}%"></div></div>
              <p class="text-xs text-slate-500 mt-1">${n === b.ids.length ? 'Dominado.' : `Repasa: ${b.ids.filter((id) => E.casos[id]?.intentos[0] !== id).map((id) => `#${id} ${heuristica(id).nombre}`).join(' · ')}`}</p>
            </div>`;
          }).join('')}</div>
        </div>
        <div class="tarjeta overflow-hidden">
          <h2 class="font-bold text-slate-900 p-5 pb-3">Detalle por reto</h2>
          <div class="divide-y divide-slate-100">${E.orden.map((h, i) => {
            const c = E.casos[h] || { intentos: [] };
            const prim = c.intentos[0];
            const icono = prim === h ? '✅' : c.revelada ? '👁' : c.resuelta ? '🟡' : '⬜';
            return `<div class="px-5 py-2.5 flex items-center gap-3 text-sm">
              <span>${icono}</span>
              <div class="grow min-w-0"><div class="font-semibold truncate">${i + 1}. ${casoPorHeuristica(h).titulo}</div>
                <div class="text-xs text-slate-500">#${h} ${heuristica(h).nombre}${prim && prim !== h ? ` · Primero dijiste #${prim} ${heuristica(prim).nombre}` : ''}</div></div>
              <span class="text-xs text-slate-400 shrink-0">${c.segundos != null ? mmss(c.segundos) : '—'}</span>
            </div>`;
          }).join('')}</div>
        </div>
        <div class="flex flex-wrap gap-2 justify-center">
          ${E.modo === 'sala' ? `<a class="btn-primario" href="/tablero.html?sala=${encodeURIComponent(E.sala.codigo)}">🏆 Ver el tablero de la sala</a>` : ''}
          <button class="repasar btn-sec">🔁 Repasar los casos</button>
          <button class="salir btn-fantasma">Salir</button>
        </div>
      </div>
    </div>`;
  $('.repasar').onclick = () => { E.actual = 0; guardar(); pantallaLab(); };
  $('.salir').onclick = salir;
  pintarConexion();
}

// ---------- Inicio ----------
const codigoUrl = new URLSearchParams(location.search).get('sala');
if (E && codigoUrl && E.sala?.codigo !== codigoUrl.toUpperCase()) E = null; // entra a otra sala
if (!E) pantallaBienvenida();
else if (E.terminado) pantallaInforme();
else pantallaLab();
