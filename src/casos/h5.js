import { encabezado, isoLocal, sumarDias, fechaLarga } from './comun.js';

export default {
  heuristica: 5,
  titulo: 'Gestión de matrícula',
  url: 'sia.campusdemo.edu/matricula',
  tarea: 'Agenda una cita con consejería para la próxima semana y luego actualiza tus datos de contacto.',
  pista: 'Prueba escoger una fecha que ya pasó, y mira qué tan cerca está un botón peligroso del que necesitas. ¿El sistema te protege antes de que te equivoques?',
  feedback: {
    problema: 'El selector de fecha acepta días que ya pasaron, y el botón destructivo «Cancelar semestre» está pegado a «Actualizar datos», con el mismo estilo y sin pedir confirmación.',
    impacto: 'Un clic distraído (o un dedo grande en el celular) puede cancelar todo un semestre. Agendar una cita en el pasado hace perder tiempo y genera citas fantasma. El costo del error es altísimo y se pudo evitar.',
    solucion: 'El calendario solo permite fechas futuras y sugiere horarios disponibles. «Cancelar semestre» se aleja a una «Zona de riesgo» en rojo, explica las consecuencias y exige escribir CANCELAR para confirmar.',
  },
  montar(el, modo, ctx) {
    const hoy = new Date();
    const pasado = sumarDias(hoy, -4);
    const base = `
      ${encabezado('Gestión de matrícula · Ingeniería de Sistemas')}
      <div class="p-5 sm:p-6 space-y-5 cuerpo">
        <div class="estado rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm">Estado académico: <b class="txt-estado text-emerald-800">ACTIVO · Semestre 6</b></div>
        <section class="space-y-2">
          <h4 class="font-bold text-slate-900">Cita con consejería académica</h4>
          <div class="flex flex-wrap gap-2 items-end">
            <label class="grow"><span class="etiqueta">Fecha de la cita</span>
              <input type="date" class="campo fecha" ${modo === 'corregida' ? `min="${isoLocal(sumarDias(hoy, 1))}"` : ''} value="${isoLocal(pasado)}"></label>
            <button class="agendar btn-sec">Agendar</button>
          </div>
          ${modo === 'corregida' ? `<div class="flex flex-wrap gap-2 text-sm"><span class="text-slate-500">Disponibles:</span>${[3, 5, 8].map((n) => `<button class="sug rounded-full bg-indigo-50 text-indigo-700 px-3 py-1" data-f="${isoLocal(sumarDias(hoy, n))}">${sumarDias(hoy, n).toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' })}</button>`).join('')}</div>` : ''}
          <p class="msg-cita text-sm"></p>
        </section>
        <section class="space-y-2">
          <h4 class="font-bold text-slate-900">Datos de contacto</h4>
          <div class="grid sm:grid-cols-2 gap-3">
            <label><span class="etiqueta">Celular</span><input class="campo" value="300 555 0123"></label>
            <label><span class="etiqueta">Correo alterno</span><input class="campo" value="estudiante@correo.com"></label>
          </div>
        </section>
        <div class="acciones flex flex-wrap gap-1"></div>
      </div>`;
    el.innerHTML = base;
    const q = (s) => el.querySelector(s);
    const cancelarSemestre = () => {
      q('.estado').className = 'estado rounded-lg bg-rose-50 border border-rose-300 px-3 py-2 text-sm';
      q('.txt-estado').className = 'txt-estado text-rose-700';
      q('.txt-estado').textContent = 'RETIRADO · Semestre cancelado';
      ctx.aviso('Tu semestre fue cancelado.', 'error');
    };
    const actualizar = () => ctx.aviso('Datos de contacto actualizados', 'ok');
    q('.agendar').onclick = () => {
      const v = q('.fecha').value;
      if (!v) return;
      const d = new Date(v + 'T12:00');
      if (modo === 'corregida' && d <= hoy) {
        q('.msg-cita').innerHTML = '<span class="text-amber-700">Elige una fecha a partir de mañana. Te sugerimos los días disponibles de arriba.</span>';
        return;
      }
      q('.msg-cita').innerHTML = `<span class="text-emerald-700">✓ Cita agendada para el ${fechaLarga(d)}.</span>`;
    };
    el.querySelectorAll('.sug').forEach((b) => (b.onclick = () => { q('.fecha').value = b.dataset.f; q('.agendar').click(); }));
    if (modo === 'fallo') {
      q('.acciones').innerHTML = `
        <button class="act btn bg-slate-700 text-white text-sm px-3">Actualizar datos</button>
        <button class="canc btn bg-slate-700 text-white text-sm px-3">Cancelar semestre</button>`;
      q('.act').onclick = actualizar;
      q('.canc').onclick = cancelarSemestre;
      return;
    }
    q('.acciones').innerHTML = `<button class="act btn-primario">Actualizar datos</button>`;
    q('.act').onclick = actualizar;
    q('.cuerpo').insertAdjacentHTML('beforeend', `
      <section class="mt-6 rounded-xl border border-rose-200 p-4 space-y-2">
        <h4 class="font-bold text-rose-700">Zona de riesgo</h4>
        <p class="text-sm text-slate-600">Cancelar el semestre retira todas tus asignaturas inscritas. No se puede deshacer desde aquí.</p>
        <button class="canc btn border border-rose-300 text-rose-700 hover:bg-rose-50 text-sm">Cancelar semestre…</button>
      </section>`);
    q('.canc').onclick = () => {
      const capa = document.createElement('div');
      capa.className = 'absolute inset-0 z-30 bg-slate-950/60 flex items-center justify-center p-4';
      capa.innerHTML = `
        <div class="bg-white rounded-2xl p-5 max-w-sm w-full space-y-3 shadow-2xl">
          <h4 class="font-bold text-lg text-rose-700">¿Cancelar el semestre 2026-2?</h4>
          <ul class="text-sm text-slate-600 list-disc pl-5 space-y-1">
            <li>Se retiran tus 5 asignaturas inscritas.</li><li>Pierdes el valor pagado de la matrícula.</li><li>Debes pedir reingreso para volver.</li></ul>
          <label class="block text-sm">Escribe <b>CANCELAR</b> para confirmar:<input class="campo mt-1 conf" autocomplete="off"></label>
          <div class="flex justify-end gap-2"><button class="no btn-primario">No, mantener mi semestre</button><button class="si btn bg-rose-600 text-white" disabled>Cancelar semestre</button></div>
        </div>`;
      el.appendChild(capa);
      capa.querySelector('.conf').oninput = (e) => (capa.querySelector('.si').disabled = e.target.value.trim().toUpperCase() !== 'CANCELAR');
      capa.querySelector('.no').onclick = () => capa.remove();
      capa.querySelector('.si').onclick = () => { capa.remove(); cancelarSemestre(); };
    };
  },
};
