# Regalo de lirios

Proyecto web de regalo para Karol. La página inicial muestra una intro nocturna y un ramo 3D; después abre un menú con páginas separadas para la canción, las fotos y la carta.

## Estructura

- `index.html`: entrada de la experiencia.
- `HTML/`: páginas del menú y sus apartados.
- `CSS/` y `JS/`: estilos y comportamiento, separados por página.
- `assets/`: modelo 3D y decoración SVG.
- `media/musica/`: canciones usadas por el reproductor.
- `media/fotos/`: fotos de la galería.
- `python/`: animación independiente de lirios en Python.
- `screenshots/`: capturas de la animación Python.
- `backups/`: versiones anteriores conservadas.

El modelo 3D rosa está en `assets/pink-lily-source.glb`. La ficha original lo publica con licencia CC0 1.0: https://mint.gg/free-3d-models/pink-lily-flower

## Abrir la página

Abre la carpeta raíz en VS Code y ejecuta Live Server desde `index.html`, o inicia un servidor desde la raíz:

```powershell
py -m http.server 8000
```

Luego visita `http://localhost:8000`. La intro 3D carga Three.js desde jsDelivr y necesita conexión a internet. Mantén `media/musica/` y `media/fotos/` dentro del proyecto para que los apartados puedan cargar sus archivos.

## Animación de Python

La animación independiente está en `python/lirio.py`. Desde la carpeta raíz, ejecútala así:

```powershell
.\.venv\Scripts\python.exe python\lirio.py
```

Los requisitos y controles están en [python/README.md](python/README.md).
