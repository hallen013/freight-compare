# Comparador de Fletes — ETS2 y ATS

[English (US)](README.md) · **Español** · [Português (Brasil)](README.pt-BR.md)

Una aplicación web instalable (PWA) que compara fletes de **Euro Truck Simulator 2** y **American Truck Simulator** y te dice cuál paga más **por hora real**.

> **Proyecto de fans no oficial.** Sin vínculo, aprobación ni conexión con SCS Software. *Euro Truck Simulator 2* y *American Truck Simulator* son marcas de sus respectivos propietarios. Este proyecto no usa logotipos ni arte oficiales.

**App en línea:** <https://hallen013.github.io/freight-compare/>

## 1. Qué hace

- Compara de **1 a 5 viajes** lado a lado (añade y quita con los botones).
- Para cada viaje, indica la **distancia**, el **valor del flete** y el **peso de la carga**. Opcionalmente, añade la **distancia hasta la carga** (el trayecto en vacío antes de recogerla), que cuenta como tiempo y combustible extra.
- Estima el **tiempo real** de cada viaje como `tiempo fijo + distancia × ritmo de la categoría de peso` (Ligera, Media, Pesada, Muy pesada). La carga más pesada es más lenta, por eso el peso importa.
- Muestra, por viaje: tiempo real total, valor por km (o milla) y **valor por hora real** (la métrica principal).
- **Calibra con tu propio cronómetro:** cronometra un viaje real y la app aprende tu ritmo para esa categoría de peso.
- **Combustible opcional:** indica el consumo medio y el precio del combustible para ver también el combustible usado, su coste, el beneficio, el beneficio por km/milla y el **beneficio por hora real**.
- Resalta el viaje más rentable y clasifica todas las opciones.
- Interfaz en **portugués (Brasil), inglés (EE. UU.) y español**. En el primer inicio usa el idioma del dispositivo (inglés si no es ninguno de los tres).
- Unidades **métricas** (km, litros, km/L, toneladas) o **imperiales** (millas, galones estadounidenses, mpg, libras); símbolo de moneda **€** o **US$**.
- Se instala como una app normal y funciona **100% sin conexión**. Un aviso te informa cuando hay una nueva versión. Tus viajes y ajustes se guardan solo en tu dispositivo (no se envía nada a ningún sitio).
- HTML, CSS y JavaScript puros: sin framework, sin servidor, sin paso de compilación.

## 2. Cómo instalar

Abre primero la dirección de la app en tu navegador y luego:

### Windows — Microsoft Edge
1. Abre la dirección de la app en Edge.
2. Haz clic en el **icono de instalar** en el extremo derecho de la barra de direcciones, o abre el **menú … → Aplicaciones → Instalar este sitio como aplicación**.
3. Confirma con **Instalar**. La app se abre en su propia ventana y se puede anclar al menú Inicio o a la barra de tareas.

### Windows — Google Chrome
1. Abre la dirección de la app en Chrome.
2. Haz clic en el **icono de instalar** en el extremo derecho de la barra de direcciones, o abre el **menú ⋮ → Enviar, guardar y compartir → Instalar página como aplicación…** (el texto varía un poco según la versión de Chrome).
3. Confirma con **Instalar**. La app se abre en su propia ventana, como la Calculadora de Windows.

### Android — Chrome
1. Abre la dirección de la app en Chrome.
2. Toca el **menú ⋮ → Instalar aplicación** (o **Añadir a la pantalla de inicio**) y confirma.
3. Ábrela desde la pantalla de inicio o el cajón de apps.

### iPhone / iPad — Safari
1. Abre la dirección de la app en **Safari**.
2. Toca el botón **Compartir** y luego **Añadir a pantalla de inicio**.
3. Toca **Añadir**. Ábrela desde el nuevo icono de la pantalla de inicio.

Después de la primera carga, la app funciona sin conexión a internet.

## 3. Cómo usar

1. **Rellena los viajes.** Para cada flete, escribe la distancia, el valor del flete y el peso de la carga (todos aparecen en la pantalla del flete). Los viajes a los que les falte alguno de esos campos se muestran como incompletos y quedan fuera de la comparación. Si la carga está lejos, rellena la *Distancia hasta la carga* (opcional).
2. **Revisa la categoría de peso.** Cada viaje muestra su categoría en una etiqueta:

   | Categoría | Peso de la carga | Ritmo por defecto (tiempo real, además del tiempo fijo) |
   |---|---|---|
   | Ligera | menos de 15 t | 2,57 min por cada 100 km |
   | Media | 15 t a menos de 25 t | 4,33 min por cada 100 km |
   | Pesada | 25 t a menos de 40 t | 4,90 min por cada 100 km |
   | Muy pesada | 40 t o más | 5,18 min por cada 100 km (**estimado**, no medido) |

   En unidades imperiales los mismos límites se muestran en libras (convertidos desde toneladas).
3. **Define tu propio ritmo (recomendado).** Los valores por defecto son los del autor (consulta la sección 4) y los tuyos probablemente serán distintos. En la tarjeta de cualquier viaje, pulsa **Calibrar con este viaje**, escribe el tiempo real de tu cronómetro y pulsa **Guardar como mi ritmo**. Pon en marcha el cronómetro cuando salgas con el remolque enganchado y páralo cerca de la plaza de aparcamiento. **No** incluyas el trayecto hasta la carga. Se actualiza el ritmo de esa categoría (varias calibraciones de la misma categoría se promedian). También puedes escribir el ritmo directamente en *Ajustes → Tiempo real*, y **Restaurar** devuelve el valor del autor.
4. **Tiempo fijo por viaje** (por defecto 5 min): los minutos reales que no dependen de la distancia, como salir del patio, tramos lentos de ciudad y aparcar. Cámbialo en *Ajustes → Tiempo real*.
5. **Elige idioma, unidades y moneda** en *Ajustes*. La moneda solo cambia el símbolo. Cambiar las unidades cambia las etiquetas pero **no** convierte los números ya escritos, así que vuelve a introducir los valores al cambiar. Los valores de combustible se recuerdan por separado para cada sistema de unidades.
6. **Añade combustible (opcional).** Rellena **los dos**: consumo medio y precio del combustible. Si falta alguno, la comparación usa solo el valor del flete.
7. **Lee los resultados.**
   - **Tiempo real total** = tiempo fijo + distancia × ritmo de la categoría de peso + distancia hasta la carga × ritmo Ligera.
   - **Valor por km/milla** = valor del flete ÷ distancia.
   - **Valor por hora real** = valor del flete ÷ tiempo real total en horas.
   - Con combustible: **combustible usado** = (distancia + distancia hasta la carga) ÷ consumo (km/L en métrico, mpg en imperial); **coste del combustible** = combustible usado × precio; **beneficio** = valor del flete − coste del combustible; además del beneficio por km/milla y el **beneficio por hora real**.
   - La clasificación usa el *beneficio por hora real* cuando el combustible está rellenado y el *valor por hora real* en los demás casos. El mejor viaje se resalta en verde.

Un beneficio negativo se muestra en rojo.

## 4. Valores de referencia del autor

Los ritmos por defecto son mediciones del propio autor, no datos oficiales del juego:

- **Juego:** Euro Truck Simulator 2.
- **Método:** un viaje real por categoría de peso (Ligera, Media y Pesada), en Alemania. El cronómetro corrió desde que el camión empezó a moverse con el remolque enganchado hasta llegar a la zona de aparcamiento. El tiempo fijo se descontó antes de calcular el ritmo por km, de modo que una medición en una distancia sirva para otras distancias.
- **Tiempo fijo (5 min):** medido en un flete corto. Los puertos pueden aumentarlo un poco.
- **Estilo de conducción:** agresivo. Multas desactivadas, saltándose semáforos en rojo, usando el arcén, muy por encima del límite de velocidad y viaje rápido hasta la carga. Quien conduce con normalidad tardará más de lo que indican estos valores.
- **Muy pesada (40 t o más):** no medida. El valor se extrapola de las otras tres categorías y aparece como *estimado*.
- **Muestra:** un único viaje por categoría, así que trata los valores como orientativos y calibra con tu propio cronómetro.
- **Límites:** los límites de 15, 25 y 40 t proceden de la observación del autor en el juego (empieza a tratar la carga como pesada desde 25 t). Se convirtieron a libras para las unidades imperiales y **no se verificaron en American Truck Simulator**.

## 5. Publica tu propia copia en GitHub Pages

1. Inicia sesión en GitHub y haz clic en **Fork** en este repositorio (o crea un repositorio público nuevo y sube todos estos archivos a su raíz).
2. En tu repositorio, abre **Settings → Pages**.
3. En **Build and deployment → Source**, elige **Deploy from a branch**. Selecciona la rama **main** y la carpeta **/ (root)** y haz clic en **Save**.
4. Espera uno o dos minutos. Tu app estará en `https://TU-USUARIO-GITHUB.github.io/NOMBRE-DEL-REPOSITORIO/`.
5. Si cambias algún archivo más adelante, aumenta también `CACHE_VERSION` al principio de `sw.js` (por ejemplo `v1.1.0` → `v1.1.1`). Si no, las copias instaladas seguirán usando los archivos antiguos. Cuando lo haces, los usuarios ven un aviso de **«nueva versión disponible»** y se actualizan con un toque.

Para añadir un idioma: copia `locales/en-US.js`, traduce los valores (no las claves), añade el nuevo idioma a la lista `SUPPORTED` de `js/app.js` y al `<select id="setLang">` de `index.html`, carga el archivo en `index.html` e inclúyelo en `APP_FILES` en `sw.js`.

## Contenido del repositorio

`index.html` · `css/style.css` · `js/calc.js` (cálculos) · `js/app.js` (interfaz) · `locales/` (textos por idioma) · `manifest.webmanifest` · `sw.js` (sin conexión y actualizaciones) · `icons/`

## Licencia

[MIT](LICENSE) © hallen013
