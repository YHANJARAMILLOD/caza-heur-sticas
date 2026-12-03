import { encabezado } from './comun.js';

export default {
  heuristica: 1,
  titulo: 'Entrega del proyecto final',
  url: 'aulavirtual.campusdemo.edu/ingsoft2/entregas',
  tarea: 'Sube el PDF de tu proyecto final antes de que cierre la entrega. Elige el archivo y pulsa «Subir».',
  pista: 'Fíjate en qué te dice la pantalla después de pulsar «Subir». ¿Sabes si funcionó, si va a medias o si falló?',
  feedback: {
    problema: 'Al pulsar «Subir» la pantalla no cambia: no hay indicador de carga, ni progreso, ni confirmación. El sistema trabaja «en silencio».',
    impacto: 'El estudiante no sabe si su entrega llegó. Vuelve a pulsar (y se crean entregas duplicadas), recarga la página o escribe angustiado al docente. La incertidumbre genera estrés justo en un momento crítico.',
    solucion: 'El botón cambia a «Subiendo…», aparece una barra de progreso con porcentaje y tiempo restante, y al final una confirmación con hora y número de comprobante. El botón se bloquea para evitar duplicados.',
  },
  montar(el, modo, ctx) {
    let archivo = null;
    let entregas = 0;
    let subiendo = false;
    el.innerHTML = `
      ${encabezado('Aula virtual · Ingeniería de Software II')}
      <div class="p-5 sm:p-6 space-y-5">
        <div>
          <div class="text-xs font-semibold text-indigo-600 uppercase tracking-wide">Actividad evaluable · 40 %</div>
          <h3 class="text-xl font-bold text-slate-900">Entrega final del proyecto</h3>
          <p class="text-sm text-slate-500">Cierra hoy a las 23:59 · Formato PDF · Máximo 20 MB</p>
        </div>
        <div class="rounded-xl border-2 border-dashed border-slate-300 p-5 text-center bg-slate-50">
          <div class="text-3xl">📄</div>
          <p class="nombre-archivo text-sm text-slate-500 my-2">Ningún archivo seleccionado</p>
          <button class="elegir btn-sec text-sm">Elegir archivo</button>
        </div>
        <div class="estado"></div>
        <div class="flex items-center justify-between gap-3 flex-wrap">
          <button class="subir btn-primario">Subir</button>
          <button class="historial text-xs text-slate-400 underline">Historial de entregas</button>
        </div>
      </div>`;
    const q = (s) => el.querySelector(s);
    q('.elegir').onclick = () => {
      archivo = 'proyecto_final_grupo3.pdf';
      q('.nombre-archivo').innerHTML = `<b class="text-slate-800">${archivo}</b> · 4,2 MB`;
    };
    q('.historial').onclick = () => {
      ctx.aviso(
        entregas === 0
          ? 'No hay entregas registradas.'
          : `Entregas registradas: ${entregas}${entregas > 1 ? ' (¡duplicadas!)' : ''}`,
        entregas > 1 ? 'alerta' : 'info',
      );
    };
    q('.subir').onclick = () => {
      if (modo === 'fallo') {
        // No pasa nada visible. Pero cada clic crea otra entrega por detrás.
        if (archivo) setTimeout(() => entregas++, 2500);
        return;
      }
      if (!archivo) {
        q('.estado').innerHTML = `<p class="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">Primero elige el archivo PDF que quieres entregar.</p>`;
        return;
      }
      if (subiendo) return;
      subiendo = true;
      const b = q('.subir');
      b.disabled = true;
      b.innerHTML = `<span class="girar inline-block size-4 border-2 border-white border-t-transparent rounded-full"></span> Subiendo…`;
      q('.elegir').disabled = true;
      q('.estado').innerHTML = `
        <div class="rounded-xl border border-slate-200 p-4">
          <div class="flex justify-between text-sm mb-2"><span class="txt">Subiendo ${archivo}…</span><b class="pct">0 %</b></div>
          <div class="h-2.5 bg-slate-200 rounded-full overflow-hidden"><div class="barra h-full bg-indigo-600 rounded-full transition-all" style="width:0%"></div></div>
          <p class="det text-xs text-slate-500 mt-2">0 de 4,2 MB · calculando tiempo restante…</p>
        </div>`;
      let p = 0;
      const t = setInterval(() => {
        p = Math.min(100, p + 7 + Math.random() * 9);
        q('.barra').style.width = p + '%';
        q('.pct').textContent = Math.floor(p) + ' %';
        q('.det').textContent = `${((4.2 * p) / 100).toFixed(1)} de 4,2 MB · quedan unos ${Math.max(1, Math.round((100 - p) / 12))} s`;
        if (p >= 100) {
          clearInterval(t);
          entregas = 1;
          const hora = new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
          q('.estado').innerHTML = `
            <div class="rounded-xl border border-emerald-300 bg-emerald-50 p-4 flex gap-3">
              <span class="text-2xl">✅</span>
              <div class="text-sm"><b class="text-emerald-800">Entrega recibida a las ${hora}.</b><br>
              Comprobante <span class="font-mono">#CD-${Math.floor(10000 + Math.random() * 89999)}</span> · Te enviamos una copia a tu correo.</div>
            </div>`;
          b.innerHTML = '✓ Entregado';
        }
      }, 300);
      ctx.alLimpiar(() => clearInterval(t));
    };
  },
};
