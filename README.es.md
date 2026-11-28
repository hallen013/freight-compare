# Comparador de Fletes — ETS2 y ATS

[English (US)](README.md) · **Español** · [Português (Brasil)](README.pt-BR.md)

Una aplicación web instalable (PWA) que compara fletes de **Euro Truck Simulator 2** y **American Truck Simulator** y te dice cuál paga más **por hora real de juego**.

> **Proyecto de fans no oficial.** Sin vínculo, aprobación ni conexión con SCS Software. *Euro Truck Simulator 2* y *American Truck Simulator* son marcas de sus respectivos propietarios. Este proyecto no usa logotipos ni arte oficiales.

**App en línea:** `https://hallen013.github.io/freight-compare/` (cámbialo por tu propia dirección después de publicar)

## 1. Qué hace

- Compara de **1 a 5 viajes** lado a lado (botones para añadir y quitar).
- Para cada viaje indicas la **distancia**, el **valor del flete** y el **tiempo de viaje en el juego** (horas y minutos). Opcionalmente, el **tiempo en el juego hasta llegar a la carga**, que se suma al tiempo total.
- Convierte el tiempo del juego en tiempo real con una **escala de tiempo** ajustable (por defecto: 4 segundos reales = 1 minuto de juego).
- Muestra, por viaje: tiempo real total, valor por km (o milla) y **valor por hora real** (la métrica principal).
- **Combustible opcional:** indica el consumo medio y el precio del combustible para ver además el combustible usado, el coste, el beneficio, el beneficio por km/milla y el **beneficio por hora real**.
- Destaca el viaje más rentable y clasifica todas las opciones.
- Interfaz en **portugués (Brasil), inglés (EE. UU.) y español**. En el primer arranque usa el idioma del dispositivo (inglés si no es ninguno de los tres).
- Unidades **métricas** (km, litros, L/100 km) o **imperiales** (millas, galones estadounidenses, mpg); moneda **€** o **US$** (solo el símbolo).
- Se instala como una app normal y funciona **100 % sin conexión**. Los viajes y ajustes se guardan solo en tu dispositivo (no se envía nada a ningún sitio).
- HTML, CSS y JavaScript puro: sin framework, sin servidor, sin compilación.

## 2. Cómo instalar

Primero abre la dirección de la app en el navegador. Después:

### Windows — Microsoft Edge
1. Abre la dirección de la app en Edge.
2. Haz clic en el **icono de instalar** en el extremo derecho de la barra de direcciones, o abre el **menú … → Aplicaciones → Instalar este sitio como aplicación**.
3. Confirma con **Instalar**. La app se abre en su propia ventana y se puede anclar al menú Inicio o a la barra de tareas.

### Windows — Google Chrome
1. Abre la dirección de la app en Chrome.
2. Haz clic en el **icono de instalar** en el extremo derecho de la barra de direcciones, o abre el **menú ⋮ → Enviar, guardar y compartir → Instalar página como aplicación…** (el texto varía algo entre versiones de Chrome).
3. Confirma con **Instalar**. La app se abre en su propia ventana, como la Calculadora de Windows.

### Android — Chrome
1. Abre la dirección de la app en Chrome.
2. Toca el **menú ⋮ → Instalar aplicación** (o **Añadir a la pantalla de inicio**) y confirma.
3. Ábrela desde el icono en la pantalla de inicio o en el cajón de aplicaciones.

### iPhone / iPad — Safari
1. Abre la dirección de la app en **Safari**.
2. Toca el botón **Compartir** y luego **Añadir a pantalla de inicio**.
3. Toca **Añadir**. Ábrela desde el nuevo icono de tu pantalla de inicio.

Tras la primera carga, la app funciona sin conexión a internet.

## 3. Cómo usar

1. **Rellena los viajes.** Para cada flete escribe la distancia, el valor y el tiempo de viaje en el juego. Si también quieres contar el tiempo hasta la carga, rellena el campo opcional *Tiempo hasta la carga*. Los viajes con algún campo obligatorio vacío se muestran como incompletos y quedan fuera de la comparación.
2. **Cambia el idioma** en *Ajustes → Idioma*.
3. **Ajusta la escala de tiempo** en *Ajustes → Escala de tiempo*: cuántos segundos reales equivalen a 1 minuto de juego. Por defecto es 4. Para calibrarla en tu juego, cronometra cuántos segundos reales dura 1 minuto de juego y escribe ese número.
4. **Elige unidades y moneda.** Métrico usa km, litros y L/100 km; imperial usa millas, galones estadounidenses y mpg. La moneda solo cambia el símbolo mostrado. Cambiar de unidades cambia las etiquetas pero **no convierte** los números ya escritos; vuelve a escribir las distancias al cambiar. Los valores de combustible se recuerdan por separado para cada sistema de unidades.
5. **Añade combustible (opcional).** Rellena **los dos** campos: consumo medio y precio. Si falta uno, la comparación usa solo el valor del flete.
6. **Interpreta los resultados.**
   - **Tiempo real total** = (tiempo de viaje + tiempo hasta la carga) × escala de tiempo.
   - **Valor por km/milla** = valor del flete ÷ distancia.
   - **Valor por hora real** = valor del flete ÷ tiempo real total en horas.
   - Con combustible: **combustible usado** = distancia × consumo (métrico) o distancia ÷ mpg (imperial); **coste** = combustible usado × precio; **beneficio** = valor del flete − coste; además del beneficio por km/milla y el **beneficio por hora real**.
   - La clasificación usa el *beneficio por hora real* cuando el combustible está rellenado y el *valor por hora real* en los demás casos. El mejor viaje se resalta en verde.

Notas: el combustible se calcula solo con la distancia del flete (el trayecto hasta la carga suma tiempo pero no distancia). Un beneficio negativo se muestra en rojo.

## 4. Publica tu propia copia en GitHub Pages

1. Inicia sesión en GitHub y pulsa **Fork** en este repositorio (o crea un repositorio público nuevo y sube todos estos archivos a su raíz).
2. En tu repositorio, abre **Settings → Pages**.
3. En **Build and deployment → Source**, elige **Deploy from a branch**. Selecciona la rama **main** y la carpeta **/ (root)** y pulsa **Save**.
4. Espera uno o dos minutos. Tu app estará en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPOSITORIO/`.
5. Si cambias cualquier archivo después, aumenta también `CACHE_VERSION` al inicio de `sw.js` (por ejemplo `v1` → `v2`). Si no, las copias ya instaladas siguen usando los archivos antiguos.

Para añadir un idioma: copia `locales/en-US.js`, traduce los valores (no las claves), añade el nuevo idioma a la lista `SUPPORTED` de `js/app.js` y al `<select id="setLang">` de `index.html`, carga el archivo en `index.html` y añádelo a `APP_FILES` en `sw.js`.

## Contenido del repositorio

`index.html` · `css/style.css` · `js/calc.js` (cálculos) · `js/app.js` (interfaz) · `locales/` (textos por idioma) · `manifest.webmanifest` · `sw.js` (sin conexión) · `icons/`

## Licencia

[MIT](LICENSE)
