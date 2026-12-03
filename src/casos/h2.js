import { encabezado, isoLocal, sumarDias, fechaLarga } from './comun.js';

const SALAS = [
  { id: 'N_0x1A', nombre: 'Sala 1 · 1.er piso', cap: '4 personas', extra: 'tablero' },
  { id: 'N_0x1B', nombre: 'Sala 3 · 2.º piso', cap: '6 personas', extra: 'TV y tablero' },
  { id: 'N_0x2F', nombre: 'Sala 7 · 3.er piso (silenciosa)', cap: '8 personas', extra: 'accesible' },
];
const FRANJAS = ['08:00–10:00', '10:00–12:00', '14:00–16:00', '16:00–18:00'];

export default {
  heuristica: 2,
  titulo: 'Reserva de sala en la biblioteca',
  url: 'biblioteca.campusdemo.edu/reservas',
  tarea: 'Reserva una sala de estudio para tu grupo de 5 personas el próximo jueves de 10:00 a 12:00.',
  pista: 'Lee en voz alta los nombres de los campos y botones. ¿Así hablaría un estudiante cuando pide una sala?',
  feedback: {
    problema: 'La pantalla usa el lenguaje interno del programador: NODE_ID, TS_START en formato UNIX, FLAG_BIT_0, POST_SALA_NODE. Nada de eso corresponde a cómo una persona piensa una reserva: sala, día, hora, número de personas.',
    impacto: 'El estudiante no puede completar algo tan simple como reservar una sala sin adivinar o pedir ayuda. Se equivoca de sala o de hora, y deja de confiar en el sistema.',
    solucion: 'Etiquetas en español cotidiano, salas descritas por piso, capacidad y equipos, selector de fecha y franjas horarias, y una confirmación que repite la reserva en palabras: «Sala 3, jueves de 10:00 a 12:00».',
  },
  montar(el, modo, ctx) {
    const hoy = new Date();
    const jueves = sumarDias(hoy, ((4 - hoy.getDay() + 7) % 7) || 7);
    if (modo === 'fallo') {
      el.innerHTML = `
        ${encabezado('SYS_RESERVA v2.1 — módulo BIB_ROOMS', 'usr: est_20231045')}
        <div class="p-5 sm:p-6 space-y-4 font-mono text-sm">
          <div class="grid sm:grid-cols-2 gap-4">
            <label><span class="etiqueta font-mono">NODE_ID</span>
              <select class="campo nodo">${SALAS.map((s) => `<option>${s.id}</option>`).join('')}</select></label>
            <label><span class="etiqueta font-mono">TS_START</span>
              <input class="campo ts" placeholder="epoch" inputmode="numeric"></label>
            <label><span class="etiqueta font-mono">DUR_SEC</span>
              <input class="campo" value="3600" inputmode="numeric"></label>
            <label><span class="etiqueta font-mono">PAX_N</span>
              <input class="campo" value="0" inputmode="numeric"></label>
          </div>
          <label class="flex items-center gap-2"><input type="checkbox" class="size-4"> FLAG_BIT_0</label>
          <label class="flex items-center gap-2"><input type="checkbox" class="size-4"> FLAG_BIT_1</label>
          <button class="enviar btn-primario font-mono">POST_SALA_NODE</button>
          <pre class="resp hidden bg-slate-900 text-emerald-300 rounded-lg p-3 text-xs overflow-auto"></pre>
        </div>`;
      el.querySelector('.enviar').onclick = () => {
        const ts = el.querySelector('.ts').value || 'null';
        const r = el.querySelector('.resp');
        r.classList.remove('hidden');
        r.textContent = `HTTP 200\n{"status":1,"node":"${el.querySelector('.nodo').value}","ts_start":${ts},"q":"PEND_ACK"}`;
      };
      return;
    }
    el.innerHTML = `
      ${encabezado('Biblioteca · Reservar sala de estudio')}
      <div class="p-5 sm:p-6 space-y-5">
        <div>
          <span class="etiqueta">¿Qué sala necesitas?</span>
          <div class="grid sm:grid-cols-3 gap-2 salas">
            ${SALAS.map((s, i) => `
              <label class="cursor-pointer rounded-xl border border-slate-300 p-3 has-checked:border-indigo-600 has-checked:bg-indigo-50">
                <input type="radio" name="sala" value="${i}" class="sr-only" ${i === 1 ? 'checked' : ''}>
                <b class="block">${s.nombre}</b><span class="text-xs text-slate-500">Hasta ${s.cap} · ${s.extra}</span>
              </label>`).join('')}
          </div>
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <label><span class="etiqueta">Día</span><input type="date" class="campo dia" min="${isoLocal(hoy)}" value="${isoLocal(jueves)}"></label>
          <label><span class="etiqueta">Personas</span><input type="number" class="campo" min="1" max="8" value="5"></label>
        </div>
        <div>
          <span class="etiqueta">Horario</span>
          <div class="flex flex-wrap gap-2">
            ${FRANJAS.map((f, i) => `
              <label class="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-sm has-checked:bg-indigo-600 has-checked:text-white has-checked:border-indigo-600">
                <input type="radio" name="franja" value="${f}" class="sr-only" ${i === 1 ? 'checked' : ''}>${f}</label>`).join('')}
          </div>
        </div>
        <label class="flex items-center gap-2 text-sm"><input type="checkbox" class="size-4"> Necesito una sala accesible para silla de ruedas</label>
        <button class="enviar btn-primario">Reservar sala</button>
        <div class="resp"></div>
      </div>`;
    el.querySelector('.enviar').onclick = () => {
      const s = SALAS[el.querySelector('input[name=sala]:checked').value];
      const f = el.querySelector('input[name=franja]:checked').value;
      const d = new Date(el.querySelector('.dia').value + 'T12:00');
      el.querySelector('.resp').innerHTML = `
        <div class="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm">
          ✅ <b>¡Listo!</b> Reservaste la <b>${s.nombre}</b> el <b>${fechaLarga(d)}</b>, de <b>${f.replace('–', ' a ')}</b>.
          Te enviaremos un recordatorio una hora antes.
        </div>`;
      ctx.aviso('Reserva confirmada', 'ok');
    };
  },
};
