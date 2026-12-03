export const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function crear(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export const $ = (sel, raiz = document) => raiz.querySelector(sel);
export const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

// Aviso flotante. Si se pasa un contenedor, el aviso vive dentro de él (pantallas simuladas).
export function aviso(msg, tipo = 'info', contenedor = document.body, ms = 3200) {
  let zona = contenedor.querySelector(':scope > .zona-avisos');
  if (!zona) {
    zona = crear('<div class="zona-avisos"></div>');
    contenedor.appendChild(zona);
  }
  const colores = {
    info: 'bg-slate-900 text-white',
    ok: 'bg-emerald-600 text-white',
    error: 'bg-rose-600 text-white',
    alerta: 'bg-amber-400 text-slate-900',
  };
  const n = crear(`<div class="aviso ${colores[tipo] || colores.info}" role="status">${msg}</div>`);
  zona.appendChild(n);
  setTimeout(() => n.classList.add('saliendo'), ms);
  setTimeout(() => n.remove(), ms + 400);
}

export function modal({ titulo, cuerpo, ancho = 'max-w-2xl', alCerrar }) {
  const m = crear(`
    <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 p-0 sm:p-4" role="dialog" aria-modal="true">
      <div class="bg-white w-full ${ancho} max-h-[90vh] overflow-auto rounded-t-2xl sm:rounded-2xl shadow-2xl">
        <div class="sticky top-0 bg-white/95 backdrop-blur border-b border-slate-200 px-5 py-3 flex items-center justify-between gap-4">
          <h2 class="font-bold text-lg text-slate-900">${titulo}</h2>
          <button class="cerrar-modal rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100 text-xl leading-none" aria-label="Cerrar">✕</button>
        </div>
        <div class="p-5 cuerpo-modal"></div>
      </div>
    </div>`);
  const c = m.querySelector('.cuerpo-modal');
  typeof cuerpo === 'string' ? (c.innerHTML = cuerpo) : c.appendChild(cuerpo);
  const cerrar = () => {
    m.remove();
    document.removeEventListener('keydown', esc_);
    alCerrar?.();
  };
  const esc_ = (e) => e.key === 'Escape' && cerrar();
  m.addEventListener('click', (e) => e.target === m && cerrar());
  m.querySelector('.cerrar-modal').onclick = cerrar;
  document.addEventListener('keydown', esc_);
  document.body.appendChild(m);
  return { el: m, cerrar };
}

export const mmss = (s) => {
  s = Math.max(0, Math.round(s || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

// Pseudoaleatorio determinista (para que el orden de un estudiante no cambie al recargar)
export function barajar(arr, semilla) {
  let h = 2166136261;
  for (const ch of semilla) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
