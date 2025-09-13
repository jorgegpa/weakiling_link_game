# 🎮 El Rival Más Débil - Juego Web

Este proyecto es una adaptación web del popular concurso de televisión "El Rival Más Débil". Ha sido desarrollado con una arquitectura en capas usando **HTML**, **CSS** y **JavaScript** modular.

El juego utiliza un banco de preguntas externo (`questions.json`), por lo que necesita ser ejecutado desde un servidor web local para funcionar correctamente debido a las políticas de seguridad (CORS) de los navegadores modernos.

---
## 🕹️ Cómo Jugar

1.  **Configuración Inicial**: Al abrir el juego, selecciona el número de jugadores (de 3 a 8) e introduce sus nombres.
2.  **Rondas de Preguntas**: Por turnos, los jugadores responderán preguntas de cultura general. Cada acierto aumenta el dinero en la "cadena".
3.  **Acumular Dinero**: Para asegurar el dinero de la cadena en el banco, un jugador debe presionar el botón **BANCO** antes de que le toque responder. Si alguien falla, la cadena se rompe y el dinero acumulado en esa racha se pierde.
4.  **Votación**: Al final de cada ronda, los jugadores votan para eliminar al que consideran el "rival más débil".
5.  **Ronda Final**: Cuando solo queden dos jugadores, se enfrentarán en un duelo cara a cara para determinar al ganador.

---
## 🚀 Cómo Ejecutar el Juego

Para jugar, no puedes simplemente abrir el archivo `index.html` directamente en tu navegador. Debes usar un servidor local. Aquí tienes dos métodos muy sencillos:

### Opción 1: Con Visual Studio Code (Recomendado)

Este es el método más fácil si tienes el editor de código [Visual Studio Code](https://code.visualstudio.com/).

1.  **Abrir Carpeta**: Abre la carpeta completa del proyecto en VS Code.
2.  **Instalar Extensión**: Ve al panel de **Extensiones** (`Ctrl+Shift+X`), busca `Live Server` de *Ritwick Dey* y haz clic en **Instalar**.
3.  **Iniciar Servidor**: Haz clic derecho sobre tu archivo `index.html` en el explorador de archivos y selecciona **"Open with Live Server"**. 

    Alternativamente, puedes hacer clic en el botón **"Go Live"** que aparecerá en la barra de estado en la esquina inferior derecha del editor.
4.  **¡Jugar!**: El juego se abrirá automáticamente en tu navegador en una dirección como `http://127.0.0.1:5500`.

---
### Opción 2: Con Python (Sin instalar nada extra)

Si tienes Python instalado en tu computadora (la mayoría de los sistemas Mac y Linux lo tienen, y muchos en Windows también), puedes usar su servidor web integrado.

1.  **Abrir la Terminal**:
    * **Windows**: Abre el **Símbolo del sistema** o **PowerShell**.
    * **Mac/Linux**: Abre la **Terminal**.

2.  **Navegar a la Carpeta**: Usa el comando `cd` para moverte a la carpeta donde guardaste los archivos del juego.
    ```bash
    # Ejemplo si la carpeta está en tu Escritorio
    cd Desktop/NombreDeTuCarpeta
    ```

3.  **Iniciar el Servidor**: Escribe el siguiente comando y presiona `Enter`. El comando varía ligeramente según tu versión de Python.
    * Para **Python 3**:
        ```bash
        python3 -m http.server
        ```
    * Para **Python 2** (versiones más antiguas):
        ```bash
        python -m SimpleHTTPServer
        ```
4.  **Abrir en el Navegador**: La terminal te mostrará un mensaje como `Serving HTTP on 0.0.0.0 port 8000...`. Abre tu navegador web y ve a la siguiente dirección:
    ```
    http://localhost:8000
    ```
5.  **¡Jugar!**: Haz clic en el archivo `index.html` si no se carga automáticamente.

---
## 📂 Estructura de Archivos

Asegúrate de que todos los archivos estén en la misma carpeta:

```
/TuJuego/
├── index.html         (Estructura)
├── styles.css         (Estilos visuales)
├── game.js            (Lógica principal del juego)
├── ui.js              (Manejo de la interfaz)
├── questions.json     (Banco de preguntas)
└── README.md          (Este archivo)
```