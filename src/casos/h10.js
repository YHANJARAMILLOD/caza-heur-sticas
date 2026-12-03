import { encabezado } from './comun.js';

const CAMPOS = [
  { k: 'snies', label: 'Código SNIES del programa de origen', ayuda: 'Número que identifica tu programa anterior ante el Ministerio de Educación. Aparece en el certificado de notas de tu universidad anterior o en el buscador SNIES.', ej: '16934' },
  { k: 'creditos', label: 'Créditos tipo B', ayuda: 'Créditos de asignaturas electivas (no obligatorias) que quieres que te reconozcan. Suma los créditos de esas materias en tu certificado.', ej: '9' },
  { k: 'tipologia', label: 'Tipología (A/B/C/L/P)', ayuda: 'A = fundamentación, B = disciplinar, C = electiva, L = libre elección, P = trabajo de grado. Elige la del área de tu plan actual donde encaja la materia.', ej: 'C' },
  { k: 'acta', label: 'N.º de acta CA-HOM', ayuda: 'Es el número del acta del comité que estudió tu caso. Si es tu primera solicitud, todavía no la tienes: escribe «NUEVA».', ej: 'NUEVA' },
];

export default {
  heuristica: 10,
  titulo: 'Homologación de asignaturas externas',
  url: 'sia.campusdemo.edu/homologacion',
  tarea: 'Vienes trasladado de otra universidad. Llena la solicitud para que te reconozcan 3 materias electivas (9 créditos).',
  pista: 'Intenta llenar cada campo. ¿Sabes qué significa cada término y dónde conseguir el dato? ¿La pantalla te ofrece alguna ayuda?',
  feedback: {
    problema: 'El formulario pide términos administrativos («Código SNIES», «Créditos tipo B», «Acta CA-HOM») sin explicación, sin ejemplos de formato, sin ayudas contextuales y sin una guía de los pasos. La única referencia es «consulte el Acuerdo 008».',
    impacto: 'El estudiante no puede avanzar solo: busca en internet, pregunta en la secretaría o llena los campos al azar. Las solicitudes llegan con errores, se devuelven y el trámite se demora semanas.',
    solucion: 'Cada campo tiene un ⓘ con una explicación en lenguaje sencillo y un ejemplo, hay una guía corta de 3 pasos a la vista y un botón para ver un ejemplo ya diligenciado.',
  },
  montar(el, modo, ctx) {
    const ok = modo === 'corregida';
    el.innerHTML = `
      ${encabezado('Solicitud de homologación externa')}
      <div class="p-5 sm:p-6 grid ${ok ? 'md:grid-cols-[3fr_2fr]' : ''} gap-5">
        <form class="space-y-4" novalidate>
          ${CAMPOS.map((c) => `
            <div>
              <div class="flex items-center gap-2">
                <label class="etiqueta mb-0" for="h10-${c.k}">${c.label}</label>
                ${ok ? `<button type="button" class="info grid place-items-center size-5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold" data-k="${c.k}" aria-label="¿Qué es esto?">i</button>` : ''}
              </div>
              <input id="h10-${c.k}" class="campo mt-1" data-k="${c.k}" ${ok ? `placeholder="Ej.: ${c.ej}"` : ''}>
              ${ok ? `<p class="ayuda hidden text-xs text-indigo-900 bg-indigo-50 rounded-lg p-2 mt-1" data-k="${c.k}">${c.ayuda} <b>Ejemplo: ${c.ej}</b></p>` : ''}
            </div>`).join('')}
          <label class="flex items-center gap-2 text-sm"><input type="checkbox" class="size-4"> Anexo 3 diligenciado</label>
          ${ok ? '<p class="text-xs text-slate-500 -mt-2">El Anexo 3 es el contenido de cada materia (programa o sílabo) firmado por tu universidad anterior.</p>' : ''}
          <button class="btn-primario">Radicar solicitud</button>
          <div class="res"></div>
          ${ok ? '' : '<p class="text-xs text-slate-400">Para más información consulte el Acuerdo 008 de 2019 del Consejo Académico.</p>'}
        </form>
        ${ok ? `
          <aside class="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3 h-fit">
            <h4 class="font-bold text-slate-900">Guía en 3 pasos</h4>
            <ol class="text-sm space-y-2 list-decimal pl-5 text-slate-700">
              <li>Ten a mano el <b>certificado de notas</b> de tu universidad anterior.</li>
              <li>Ten los <b>programas (sílabos)</b> de las materias en PDF.</li>
              <li>Llena el formulario: usa la ⓘ de cada campo si tienes dudas.</li>
            </ol>
            <button type="button" class="ejemplo btn-sec text-sm w-full">Ver un ejemplo diligenciado</button>
            <p class="text-xs text-slate-500">¿Sigues con dudas? Escribe a <span class="text-indigo-700">registro@campusdemo.edu</span> o usa el chat de 8:00 a 17:00.</p>
          </aside>` : ''}
      </div>`;
    el.querySelectorAll('.info').forEach((b) => (b.onclick = () => el.querySelector(`.ayuda[data-k="${b.dataset.k}"]`).classList.toggle('hidden')));
    el.querySelector('.ejemplo')?.addEventListener('click', () => {
      CAMPOS.forEach((c) => (el.querySelector(`input[data-k="${c.k}"]`).value = c.ej));
      ctx.aviso('Llenamos el formulario con un ejemplo', 'info');
    });
    el.querySelector('form').onsubmit = (e) => {
      e.preventDefault();
      const vacios = CAMPOS.filter((c) => !el.querySelector(`input[data-k="${c.k}"]`).value.trim());
      el.querySelector('.res').innerHTML = vacios.length
        ? `<p class="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">Completa todos los campos.${ok ? ' Te faltan: ' + vacios.map((c) => c.label).join(', ') + '.' : ''}</p>`
        : `<p class="text-sm text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-lg p-3">✅ Solicitud radicada con el número HOM-${Math.floor(1000 + Math.random() * 8999)}. El comité la revisará en 10 días hábiles.</p>`;
    };
  },
};
