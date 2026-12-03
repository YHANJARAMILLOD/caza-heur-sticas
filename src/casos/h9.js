import { encabezado } from './comun.js';

const ACTUAL = 'campus2026';

export default {
  heuristica: 9,
  titulo: 'Cambio de contraseña institucional',
  url: 'cuenta.campusdemo.edu/seguridad',
  tarea: 'Tu contraseña actual (de práctica) es campus2026. Cámbiala por una nueva. Prueba primero con una contraseña corta, como «abc».',
  pista: 'Provoca un error a propósito. ¿El mensaje te dice qué campo falló y cómo arreglarlo?',
  feedback: {
    problema: 'Ante cualquier error el sistema muestra «Error 422: Validation_Exception at AuthController.php», borra todos los campos y no marca cuál falló ni qué regla se incumplió.',
    impacto: 'El estudiante no puede corregir lo que no entiende: prueba a ciegas, se bloquea la cuenta o termina llamando a soporte. Además, el código técnico expone detalles internos del sistema.',
    solucion: 'Mensajes en lenguaje claro junto a cada campo («Te faltan 3 caracteres», «Las contraseñas no coinciden»), una lista de requisitos que se marca en vivo, y los datos que ya escribiste se conservan.',
  },
  montar(el, modo, ctx) {
    el.innerHTML = `
      ${encabezado('Mi cuenta · Seguridad')}
      <form class="p-5 sm:p-6 space-y-4 max-w-md" novalidate>
        <p class="text-xs text-slate-500 bg-slate-50 rounded-lg p-2">🔒 Simulación: no escribas aquí tu contraseña real.</p>
        <div class="error-global"></div>
        <label class="block"><span class="etiqueta">Contraseña actual</span><input type="password" class="campo act" autocomplete="off"><span class="m-act text-xs"></span></label>
        <label class="block"><span class="etiqueta">Contraseña nueva</span><input type="password" class="campo nue" autocomplete="off"><span class="m-nue text-xs"></span></label>
        ${modo === 'corregida' ? `
          <ul class="reglas text-xs space-y-1">
            <li data-r="largo">○ Al menos 10 caracteres</li>
            <li data-r="num">○ Al menos un número</li>
            <li data-r="dif">○ Distinta a la contraseña actual</li>
          </ul>` : ''}
        <label class="block"><span class="etiqueta">Confirmar contraseña nueva</span><input type="password" class="campo con" autocomplete="off"><span class="m-con text-xs"></span></label>
        ${modo === 'corregida' ? '<label class="flex items-center gap-2 text-sm"><input type="checkbox" class="ver size-4"> Mostrar contraseñas</label>' : ''}
        <button class="btn-primario">Cambiar contraseña</button>
      </form>`;
    const q = (s) => el.querySelector(s);
    const reglas = (v) => ({ largo: v.length >= 10, num: /\d/.test(v), dif: v.length > 0 && v !== ACTUAL });
    if (modo === 'corregida') {
      q('.nue').oninput = () => {
        const r = reglas(q('.nue').value);
        el.querySelectorAll('.reglas li').forEach((li) => {
          const ok = r[li.dataset.r];
          li.className = ok ? 'text-emerald-700' : 'text-slate-500';
          li.textContent = (ok ? '✓ ' : '○ ') + li.textContent.slice(2);
        });
      };
      q('.ver').onchange = (e) => el.querySelectorAll('input[type=password],input.ps').forEach((i) => { i.type = e.target.checked ? 'text' : 'password'; i.classList.add('ps'); });
    }
    q('form').onsubmit = (e) => {
      e.preventDefault();
      const a = q('.act').value, n = q('.nue').value, c = q('.con').value;
      const errores = {};
      if (a !== ACTUAL) errores.act = a ? 'La contraseña actual no es correcta. Recuerda: en esta práctica es campus2026.' : 'Escribe tu contraseña actual.';
      const r = reglas(n);
      if (!r.largo) errores.nue = n ? `Debe tener al menos 10 caracteres (te faltan ${10 - n.length}).` : 'Escribe la contraseña nueva.';
      else if (!r.num) errores.nue = 'Agrega al menos un número, por ejemplo al final.';
      else if (!r.dif) errores.nue = 'La nueva contraseña debe ser distinta a la actual.';
      if (!errores.nue && c !== n) errores.con = 'Las contraseñas no coinciden. Vuelve a escribir la confirmación.';
      const hay = Object.keys(errores).length > 0;
      if (modo === 'fallo') {
        if (hay) {
          el.querySelectorAll('input').forEach((i) => (i.value = ''));
          q('.error-global').innerHTML = `<div class="rounded-lg bg-rose-600 text-white p-3 text-sm font-mono">Error 422: Validation_Exception at AuthController.php:118 [ERR_PWD_POLICY_0x3]</div>`;
        } else {
          q('.error-global').innerHTML = `<div class="rounded-lg bg-slate-200 p-3 text-sm font-mono">200 OK</div>`;
        }
        return;
      }
      for (const k of ['act', 'nue', 'con']) {
        q('.m-' + k).innerHTML = errores[k] ? `<span class="text-rose-600">⚠ ${errores[k]}</span>` : '';
        q('.' + k).classList.toggle('border-rose-500', !!errores[k]);
      }
      if (hay) {
        q('.error-global').innerHTML = `<div class="rounded-lg bg-rose-50 border border-rose-200 text-rose-800 p-3 text-sm">No pudimos cambiar la contraseña: revisa ${Object.keys(errores).length === 1 ? 'el campo marcado' : 'los campos marcados'}. Tus datos se conservaron.</div>`;
        q('.' + Object.keys(errores)[0]).focus();
      } else {
        q('.error-global').innerHTML = `<div class="rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 p-3 text-sm">✅ Listo, tu contraseña se cambió. La próxima vez entra con la nueva.</div>`;
        ctx.aviso('Contraseña actualizada', 'ok');
      }
    };
  },
};
