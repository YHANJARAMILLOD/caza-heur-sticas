# Web Caza Heurísticas

Para estudiantes de la UNAL · Web: https://caza-heuristicas.vercel.app

Actividad de clase para aprender las 10 heurísticas de usabilidad de Jakob Nielsen.
Cada estudiante recorre 10 pantallas de un campus simulado con un fallo escondido, diagnostica
qué heurística se viola, lee la explicación y compara la versión con fallo y la corregida.

## Páginas

| Ruta | Para quién | Qué hace |
|---|---|---|
| `/` | Estudiantes | Entrar con código de sala, nombre y correo; 10 retos; informe final por bloque |
| `/docente` | Docente | Crear salas (con clave), proyectar código + QR, resultados en vivo, matriz de confusión, CSV |
| `/tablero?sala=CODIGO` | Todos | Ranking y estadísticas del grupo, **sin correos** |

## Cómo usarla en clase

1. Antes de clase: abre `/docente`, crea una sala (p. ej. «CátedraTech · Grupo 2») y elige una clave.
2. En clase: pulsa **Proyectar código**. Los estudiantes escanean el QR o entran a la web y escriben el código.
3. Durante la actividad (≈ 35–45 min) el panel se actualiza solo cada 5 s.
4. Cierre: proyecta el **Tablero público** y usa «Confusiones más frecuentes» y la matriz para la discusión.
5. Descarga el CSV para calificar.

Reglas del puntaje: 100 puntos por diagnóstico correcto **al primer intento**. Los intentos siguientes
se registran (sirven para el análisis) pero no suman. El orden de los retos es distinto para cada
estudiante, para que no se copien de la pantalla vecina.

## Datos

Supabase, proyecto `despertar`, tablas `caza_salas`, `caza_participantes`, `caza_respuestas`.
Las tablas tienen RLS activado sin políticas: el navegador solo puede llamar a las funciones `caza_*`.
La clave de docente se guarda cifrada (bcrypt). Si el proyecto se pausa por inactividad, reactívalo
desde el panel de Supabase antes de la clase.

## Desarrollo

```bash
npm install
npm run dev
```
