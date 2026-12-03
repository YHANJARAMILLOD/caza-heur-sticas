export const encabezado = (seccion, extra = '') => `
  <div class="flex items-center justify-between gap-3 bg-indigo-950 text-white px-4 py-2.5">
    <div class="flex items-center gap-2 min-w-0">
      <span class="grid place-items-center size-7 rounded-md bg-amber-400 text-indigo-950 font-black text-sm">UD</span>
      <div class="min-w-0 leading-tight">
        <div class="text-[11px] uppercase tracking-wider text-indigo-300">Universidad Campus Demo</div>
        <div class="font-semibold truncate">${seccion}</div>
      </div>
    </div>
    <div class="text-xs text-indigo-200 shrink-0">${extra || '👤 Estudiante'}</div>
  </div>`;

export const fechaLarga = (d) =>
  d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export const isoLocal = (d) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};

export const sumarDias = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
