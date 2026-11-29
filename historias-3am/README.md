# Serie "Historias de las 3 de la mañana"

Guiones de terror para Shorts, Reels y TikTok (vertical 9:16, de 1 a 2 min), hechos con HyperFrames en 3D low-poly nocturno.

## Reglas de la saga (aplicar siempre)

1. **Gancho inquietante de menos de 3 segundos**, una sola frase. En el montaje va **antes** del título de la serie.
2. **Final abierto**, sin explicar lo ocurrido, con una pregunta al espectador.
3. **Serie con nombre y sello recurrentes**:
   - Nombre: "Historias de las 3 de la mañana · Ep. N: Título"
   - Sello sonoro al inicio: tono de las 3:00 (tres campanadas graves, `sello-3am.mp3`).
   - Frase de cierre fija: "Mañana, otra historia de las 3 de la mañana."

## Estilo

- Voz baja y pausada, con medio segundo de silencio antes de cada giro.
- Fondo casi negro, subtítulos grandes palabra por palabra (la palabra clave en rojo), música sin letra y volumen bajo.
- Leyendas reales: decir "según la tradición" y avisar en la descripción de qué parte es ficción.
- Look: 3D low-poly de noche (luna fría, una sola luz cálida), placas tipo "3:00 AM", etiquetas rojas, tarjeta de título y tarjeta de cierre.

## Archivos

- `ep1-la-llamada.md` y `ep2-charro-negro.md`: guion grabado, tabla de planos, descripción para publicar y prompts.
- `renders/ep1-la-llamada.mp4`, `renders/ep2-charro-negro.mp4`: los vídeos finales.
- `preview.html`: previsualización vertical de los dos episodios. Ábrela en el navegador.
- `ep1-la-llamada/`, `ep2-charro-negro/`: proyectos HyperFrames editables (`compositions/mundo.html` = escenas 3D y planos; `subtitulos.html`; `rotulos.html`).
- `_shared/noche3d.js`: motor 3D compartido (personajes, caballo, charro, bolsa, moneda, cámara por planos, grano y viñeta).
- `_src/`: voces originales y reordenadas, tiempos de cada palabra, efectos de sonido.
- `_tools/`: `reorder.py` (pone el gancho antes del título), `build.py` (genera subtítulos, rótulos e `index.html`).

## Cómo rehacer o editar un episodio

```bash
cd historias-3am
python3 _tools/reorder.py          # si cambias una voz en _src/
python3 _tools/build.py ep1 ep2    # regenera subtítulos, rótulos y mezcla
cd ep2-charro-negro
node ../../skills/hyperframes/scripts/plugin-cli.mjs check
node ../../skills/hyperframes/scripts/plugin-cli.mjs render -o ../renders/ep2-charro-negro.mp4
```

Placas, etiquetas, palabras clave y efectos de cada episodio están en `EPISODES` dentro de `_tools/build.py`; los planos de cámara, en `S.shots` de cada `compositions/mundo.html`.

## Tareas habituales

- Nuevo episodio: copiar un proyecto, grabar la voz, `hyperframes transcribe` (modelo `small`, `--language es`), añadir su plan a `_tools/reorder.py` y a `EPISODES`, escribir sus sets y planos en `mundo.html`, crear `epN-titulo.md` y añadirlo a `preview.html`.
- Ideas pendientes: La Llorona, Isla de las Muñecas, El Nahual, Callejón del Beso, La Mulata de Córdoba, El ascensor con un piso extra.

## Pendiente: música real

Los efectos (drone, viento, grillos, herraduras, respiración, tono de llamada, resoplido, moneda) están sintetizados en local, porque esta sesión no tenía acceso a ningún catálogo de música. La **guitarra sola con eco** del Ep. 2 falta. Para añadirla: `npx hyperframes auth login` (gratis) y luego `media-use resolve --type bgm`, o deja tu pista en `assets/audio/` y añádela como `<audio>` en `index.html` con `data-volume` ≈ 0.12.
