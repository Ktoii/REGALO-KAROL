# Lirio ASCII en Python

`lirio.py` dibuja y anima un ramo de lirios con arte de puntos braille. Requiere Python 3.12 y las dependencias de `requirements.txt`.

Desde PowerShell, en la carpeta raíz del proyecto:

```powershell
.\.venv\Scripts\python.exe -m pip install -r python\requirements.txt
.\.venv\Scripts\python.exe python\lirio.py
```

Para elegir el tamaño inicial de la ventana:

```powershell
.\.venv\Scripts\python.exe python\lirio.py --size 800x500
```

Controles: `Espacio` reinicia la animación, `F` o `F11` alterna pantalla completa, `S` guarda una captura PNG, `T` guarda el cuadro actual como texto braille y `Esc` o `Q` cierra la ventana.
