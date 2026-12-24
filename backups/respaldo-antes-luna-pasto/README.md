# Regalo de lirios

La página está separada en `index.html`, `CSS/style.css` y `JS/script.js`. Al abrirla, una breve intro de puntos inspirada en `python/lirio.py` muestra cómo crece el ramo; se disuelve hacia los tres lirios 3D y entonces aparece el botón para abrir la carta. El ramo usa el modelo rosa en `assets/pink-lily-source.glb`, cargado con sus texturas en Three.js.

El GLB se publica en Mint bajo licencia CC0 1.0, que permite usarlo y modificarlo. Fuente: https://mint.gg/free-3d-models/pink-lily-flower

La copia anterior a los últimos detalles está en `respaldo-antes-detalles/`. Para volver a ella, reemplaza `index.html`, `CSS/style.css`, `JS/script.js` y `README.md` por sus copias dentro de esa carpeta; el modelo está respaldado también en `respaldo-antes-detalles/assets/`.

La versión antes de añadir la intro está en `respaldo-antes-intro/`.

La intro previa al retoque de volumen está en `respaldo-intro-antes-realismo/`.

Abre la carpeta con Live Server desde VS Code, o sirve la carpeta con `py -m http.server 8000` y visita `http://localhost:8000`. Three.js se carga desde jsDelivr y necesita conexión a internet.

## Animación independiente en Python

`python/lirio.py` es una animación aparte de la página web. Usa pygame y numpy, instalados en `.venv`. Desde PowerShell puedes iniciarla así:

```powershell
.\.venv\Scripts\python.exe python\lirio.py
```

Los pasos completos y los controles están en [python/README.md](python/README.md).
