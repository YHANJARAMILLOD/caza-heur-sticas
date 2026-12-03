import { encabezado } from './comun.js';

export default {
  heuristica: 8,
  titulo: 'Pago de derechos de grado',
  url: 'pagos.campusdemo.edu/grado',
  tarea: 'Paga tus derechos de grado (pago simulado, no se cobra nada). Encuentra cuánto debes y completa el pago.',
  pista: '¿Cuánto tardaste en encontrar el valor a pagar y el botón de pago? ¿Qué te distrajo en el camino?',
  feedback: {
    problema: 'La pasarela está saturada: banners que parpadean, una marquesina de noticias, publicidad de diplomados y togas, una ventana emergente de boletín y botones llamativos. El valor a pagar y el botón de pago quedan escondidos y son lo menos visible de la pantalla.',
    impacto: 'Cada elemento extra compite por la atención y reduce la visibilidad de lo esencial. El estudiante tarda más, duda si está en el lugar correcto, hace clic en lo que no es o desconfía de la página justo cuando va a pagar.',
    solucion: 'Una sola tarjeta con el concepto, el valor, la fecha límite, el medio de pago y un único botón principal «Pagar $412.000». Lo demás se elimina o pasa a un enlace discreto.',
  },
  montar(el, modo, ctx) {
    const pagar = () => {
      el.querySelector('.cont').innerHTML = `
        <div class="rounded-xl border border-emerald-300 bg-emerald-50 p-6 text-center space-y-1">
          <div class="text-3xl">✅</div><b class="text-emerald-800">Pago simulado aprobado</b>
          <p class="text-sm text-slate-600">Derechos de grado 2026-2 · $412.000 · Referencia GR-${Math.floor(100000 + Math.random() * 899999)}</p></div>`;
      ctx.aviso('Pago registrado', 'ok');
    };
    if (modo === 'corregida') {
      el.innerHTML = `
        ${encabezado('Pagos · Derechos de grado')}
        <div class="cont p-5 sm:p-8 flex justify-center">
          <div class="w-full max-w-md rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
            <div><div class="text-sm text-slate-500">Derechos de grado · Ceremonia de diciembre</div>
              <div class="text-4xl font-black text-slate-900 mt-1">$412.000</div>
              <div class="text-sm text-slate-500">Fecha límite: 12 de diciembre</div></div>
            <fieldset class="space-y-2"><legend class="etiqueta">Medio de pago</legend>
              ${['PSE (débito desde tu banco)', 'Tarjeta de crédito', 'Recibo para pagar en banco'].map((m, i) => `
                <label class="flex items-center gap-3 rounded-lg border border-slate-300 px-3 py-2 cursor-pointer has-checked:border-indigo-600 has-checked:bg-indigo-50">
                  <input type="radio" name="medio" ${i === 0 ? 'checked' : ''}> ${m}</label>`).join('')}</fieldset>
            <button class="pagar btn-primario w-full text-lg py-3">Pagar $412.000</button>
            <p class="text-center text-xs text-slate-400">Pago seguro · <a class="underline" href="#" onclick="return false">Otros servicios de grado</a></p>
          </div>
        </div>`;
      el.querySelector('.pagar').onclick = pagar;
      return;
    }
    el.innerHTML = `
      <div class="parpadeo bg-red-600 text-yellow-300 text-center font-black py-1.5 text-sm">🔥🔥 ¡¡ÚLTIMOS CUPOS!! DIPLOMADO EN BIG DATA CON 50 % DE DESCUENTO 🔥🔥</div>
      ${encabezado('Pagos · Derechos de grado', '🛒 Tienda (3)')}
      <div class="bg-amber-100 text-amber-900 text-xs py-1 overflow-hidden"><span class="marquesina">📰 NOTICIAS: Nueva cafetería en el bloque 21 · Torneo de ajedrez inscripciones abiertas · Encuesta de bienestar · Convocatoria de monitorías · ¡Compra tu anillo de grado!</span></div>
      <div class="cont p-3 sm:p-4 grid sm:grid-cols-[1fr_2fr_1fr] gap-3 text-sm">
        <aside class="space-y-2">
          <div class="rounded-lg bg-fuchsia-600 text-white p-3 font-bold text-center">🎓 ¡TOGA + BIRRETE $189.000!<button class="dist mt-2 block w-full bg-yellow-300 text-fuchsia-800 rounded py-1">COMPRAR YA</button></div>
          <div class="rounded-lg bg-sky-500 text-white p-3 text-center">💍 Anillos de grado<button class="dist mt-2 block w-full bg-white text-sky-700 rounded py-1">Ver catálogo</button></div>
        </aside>
        <main class="space-y-3">
          <h3 class="text-lg font-bold">Bienvenido al portal de pagos de la universidad</h3>
          <p class="text-slate-500 text-xs leading-relaxed">De conformidad con el reglamento estudiantil y las disposiciones vigentes del Consejo Superior, los estudiantes que hayan culminado su plan de estudios deberán cancelar los derechos pecuniarios correspondientes. Concepto: derechos de grado · valor a pagar <span class="text-slate-400">$412.000</span> · el no pago oportuno impedirá la participación en la ceremonia. Recuerde actualizar sus datos y consultar el calendario académico.</p>
          <div class="flex flex-wrap gap-2">
            <button class="dist btn bg-orange-500 text-white text-sm">¡Inscríbete al diplomado!</button>
            <button class="dist btn bg-emerald-500 text-white text-sm">Donar a la fundación</button>
            <button class="dist btn bg-violet-600 text-white text-sm">Descargar la app</button>
            <button class="dist btn bg-sky-600 text-white text-sm">Ver noticias</button>
            <button class="pagar text-xs text-slate-400 underline self-center">continuar</button>
          </div>
          <div class="rounded-lg bg-lime-200 text-lime-900 p-3 font-semibold text-center parpadeo">⚡ Gana una beca participando en la encuesta ⚡</div>
        </main>
        <aside class="space-y-2">
          <div class="rounded-lg bg-yellow-300 p-3 text-center font-bold">☕ 2x1 en la cafetería<button class="dist mt-2 block w-full bg-black text-yellow-300 rounded py-1">CUPÓN</button></div>
          <div class="rounded-lg bg-rose-500 text-white p-3 text-center">📸 Fotos de grado<button class="dist mt-2 block w-full bg-white text-rose-600 rounded py-1">Reservar</button></div>
        </aside>
      </div>`;
    el.querySelectorAll('.dist').forEach((b) => (b.onclick = () => ctx.aviso(`Abriste «${b.textContent.trim()}». Eso no era el pago…`, 'alerta')));
    el.querySelector('.pagar').onclick = pagar;
    const t = setTimeout(() => {
      if (!el.isConnected || !el.querySelector('.dist')) return;
      const p = document.createElement('div');
      p.className = 'absolute right-3 bottom-3 z-20 w-64 rounded-xl bg-indigo-700 text-white p-4 shadow-2xl';
      p.innerHTML = `<button class="x absolute right-2 top-1 text-indigo-300 text-xs">x</button><b>📬 ¡Suscríbete al boletín!</b><p class="text-xs mt-1 text-indigo-200">Recibe todas las novedades del campus.</p><button class="dist mt-2 w-full bg-white text-indigo-700 rounded py-1 font-semibold">¡Quiero suscribirme!</button>`;
      el.appendChild(p);
      p.querySelector('.x').onclick = () => p.remove();
      p.querySelector('.dist').onclick = () => { p.remove(); ctx.aviso('Te suscribiste al boletín 🙃', 'alerta'); };
    }, 2500);
    ctx.alLimpiar(() => clearTimeout(t));
  },
};
