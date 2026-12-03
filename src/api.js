import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

export class ErrorApi extends Error {}

async function rpc(nombre, args) {
  let resp;
  try {
    resp = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${nombre}`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
  } catch {
    throw new ErrorApi('Sin conexión. Revisa el wifi e inténtalo de nuevo.');
  }
  const texto = await resp.text();
  const datos = texto ? JSON.parse(texto) : null;
  if (!resp.ok) throw new ErrorApi(datos?.message || 'Ocurrió un error con el servidor.');
  return datos;
}

export const api = {
  crearSala: (nombre, clave) => rpc('caza_crear_sala', { p_nombre: nombre, p_clave: clave }),
  infoSala: (codigo) => rpc('caza_info_sala', { p_codigo: codigo }),
  unirse: (codigo, nombre, correo) => rpc('caza_unirse', { p_codigo: codigo, p_nombre: nombre, p_correo: correo }),
  responder: (token, heuristica, respuesta, segundos) =>
    rpc('caza_responder', { p_token: token, p_heuristica: heuristica, p_respuesta: respuesta, p_segundos: segundos }),
  terminar: (token) => rpc('caza_terminar', { p_token: token }),
  tablero: (codigo) => rpc('caza_tablero', { p_codigo: codigo }),
  panelDocente: (codigo, clave) => rpc('caza_panel_docente', { p_codigo: codigo, p_clave: clave }),
};
