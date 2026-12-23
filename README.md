# Historia del Arte · PAU (2.º de Bachillerato)

Práctica interactiva para la PAU de Historia del Arte (Comunidad de Madrid, modelo vigente): semblanzas de artistas, glosario de términos y pruebas con imágenes, todo enlazado.

**Web:** https://artepau.pages.dev/ (también en https://imolina-1.github.io/arte/)

## Qué incluye

El menú tiene cinco entradas: **Inicio · Estudiar · Practicar · Juegos · Mi progreso**.

**Estudiar**

| Sección | Qué hace |
|---|---|
| Glosario | 740 términos de T1-T18, con buscador, índice alfabético, imágenes y semblanzas relacionadas |
| Temas (`#temas`) | 75 fichas de estilo y disciplina (arquitectura, escultura, pintura y estilos generales) con características, artistas, obras y términos. Tres modos: estudio, tarjetas con repetición espaciada y simulacro |
| Semblanzas | Las 139 semblanzas (T1-T17), con buscador, enlaces directos y términos del glosario relacionados |
| Hojas de repaso (`#esquema`) | Hoja imprimible por tema: artistas, características, obras y términos |
| Cronología | Vidas de los artistas sobre un eje cronológico, filtrable por tema; cada barra abre la ficha |
| Mapa | Lugares de trabajo de los artistas (Europa y mundo), filtrables por tema |
| Comparador | Dos artistas frente a frente, con comparaciones clásicas predefinidas |
| Ficha de artista (`#a-<id>`) | Retrato, fechas, posición en la línea del tiempo, semblanza, obras, términos, contemporáneos y anterior/siguiente |

**Practicar**

| Sección | Qué hace |
|---|---|
| Simulacro de términos | Cuatro imágenes, un término y su definición por imagen, con cronómetro de 18 minutos |
| Simulacro de temas | Eliges un tema de dos y escribes características, artistas y obras; corrección orientativa por palabras clave |
| Simulacro de semblanzas | Cinco artistas al azar, eliges tres y escribes con cronómetro de 27 minutos; corrección orientativa con la semblanza modelo |
| Comentario de obra (`#comentario`) | Pregunta 4: 128 obras con identificación y comentario modelo; se estudia, se escribe sin mirar o se hace el simulacro (una de dos). Corrige título, autor, cronología, estilo y vocabulario |
| Examen completo (`#examen`) | Las cuatro preguntas en 90 minutos, con borrador guardado, nota sobre 10 y corrección por preguntas. Se puede imprimir |
| Test con imágenes | Imagen → término, término → imagen y definición → término |
| Fichas de obras | Identificar al autor desde la imagen, con repaso espaciado |
| Una semblanza, una nota | Escribes la semblanza de un artista y obtienes la nota sobre 1 punto con el desglose |
| Tarjetas de repaso | Retrato → nombre y época (o nombre → época y obras) con repetición espaciada |

**Juegos**

| Sección | Qué hace |
|---|---|
| Juegos (`#juegos`) | Cuatro partidas rápidas: detalle de obra, ¿Quién soy?, ordena la cronología y ¿de qué estilo es? Suman XP |
| Álbum (`#album`) | 138 cromos coleccionables; un sobre de tres cada 30 XP y uno de regalo al día; rarezas ★ ★★ ★★★. Con 5 sobres o más se pueden abrir de golpe y mejoran las probabilidades. Cada cromo repetido da polvo (5/20/60 según rareza). Tres pestañas: Colección, Pase de batalla (25 niveles por temporada, uno cada 40 XP; premios de polvo, sobres y cromos a elegir; temporadas bimestrales hasta mayo) y Forja (gastar polvo en elegir un cromo, uno al azar o un sobre; también se puede forjar pulsando una casilla gris) |
| Clasificación (`#clasif`) | Ranking anónimo (total, semana, racha, cromos) con podio; solo se publican cifras. Al subir de rango aparece un aviso y se puede compartir el perfil como imagen |

**Otros:** Mi progreso (resumen por tema y copia de seguridad: exportar e importar el progreso), Para hoy (sesión diaria de unos 10 minutos en la portada) y búsqueda (Ctrl+K).

Incluye una página de créditos, autoría y derechos (`#acerca`), enlazada desde el pie.

Funciona sin conexión y se puede instalar en el móvil (aplicación web progresiva).

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La página |
| `css/style.css`, `js/*.js` | Diseño y programación (`core.js`: utilidades y rutas; `semblanzas.js`: semblanzas y simulacro; `temas.js`: fichas de temas y su simulacro; `juegos.js`: juegos rápidos; `glosario.js`: glosario, simulacro de términos y tests; `extra.js`: línea del tiempo, repaso y ficha de artista; `mas.js`: progreso, comparador, esquemas, mapa y portada) |
| `data/semblanzas.js` | Las semblanzas, con los términos del glosario enlazados a cada una |
| `data/mapa.js` | Fondo cartográfico (Natural Earth, dominio público) y coordenadas de los lugares; se regenera con `geo/run.sh` |
| `data/temas.js` | Las 75 fichas de «Temas»: puntos de características con palabras clave para la corrección, obras, artistas y términos del glosario |
| `data/comentarios.js` | Las 128 obras comentadas. **No se edita a mano**: se cambian `herramientas/comentarios/1.txt` y `2.txt` y se ejecuta `python3 herramientas/comentarios/construir.py` |
| `js/obra.js`, `css/obra.css` | Comentario de obra y examen completo |
| `data/glosario.js` | Los términos, con sus obras, semblanzas e imágenes enlazadas |
| `img/ret/` | Retratos de 122 artistas, tomados de tus presentaciones (se ven en «Semblanzas» y en la corrección del simulacro; los tests siguen usando la obra) |
| `data/obras.js` | 439 obras (T1-T16 de tus presentaciones; T17 con cuatro de ellas y ocho fotografías de Wikimedia Commons), con los términos que ilustra cada una |
| `img/` | Imagen completa (hasta 1440 px, WebP) de cada artista; `img/t/` guarda las miniaturas. `img/obras/` y `img/obras/t/` hacen lo mismo con las obras de las presentaciones |
| `js/juego.js`, `css/juego.css` | Capa de juego: XP y rangos, racha, Para hoy, álbum de cromos, clasificación y estadísticas de «Mi progreso» (se engancha a los módulos existentes sin modificarlos) |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Uso sin conexión e instalación en el móvil |

## Cómo actualizar

1. Sustituye los archivos de `data/` (y las imágenes de `img/` si hace falta).
2. En `sw.js`, sube el número de `VERSION` (por ejemplo, `arte-pau-v2`) para que los móviles descarguen la versión nueva.

Los vínculos entre términos, obras e imágenes salen de las «Obras» que cita cada definición del glosario y de los pies de las imágenes. En las obras de las presentaciones (`obras.js`) cada imagen lleva su propia lista de términos aplicables, para que el test no pregunte por detalles que no se ven en la foto.

La nota de los simulacros es orientativa: comprueba la presencia de contenidos, no la calidad de la redacción.

## Estadísticas anónimas

La página envía recuentos anónimos a [GoatCounter](https://www.goatcounter.com) (sin cookies ni datos personales), cuenta `imolina` (panel: https://imolina.goatcounter.com). El código se cambia en `A.GC_CODE`, en `js/core.js`. Rutas que se registran:

| Ruta | Qué cuenta |
|---|---|
| `vista/…` | Uso de cada sección |
| `simulacro/…`, `propuesto/…`, `elegido/…`, `nota/…` | Simulacros de semblanzas, qué artistas se proponen y eligen, y su resultado |
| `ficha/…`, `leida/…` | Fichas acertadas o falladas y semblanzas leídas |
| `p1/…`, `test/…`, `glosario/termino/…` | Simulacros de términos, tests y términos consultados |

Material de uso docente. Las imágenes proceden de las presentaciones de clase; las obras y fotografías conservan los derechos de sus autores.

## Juego y clasificación anónima

La experiencia (XP), la racha y los cromos se guardan solo en el navegador (`localStorage`, claves `arte_g*`). La clasificación es opcional y anónima: al unirse se genera un identificador aleatorio y solo se envían cifras (XP, racha, cromos, minutos); no hay nombre, alias ni grupo.

Comparte servidor con la web de Historia de España: la función `/api/lb?b=arte` de https://historiapau.pages.dev (Cloudflare Pages Function + D1, tabla `lbA`). Si esa función cae, la clasificación de Arte deja de cargar, pero el resto de la web funciona. La URL está en `LB_URL`, en `js/juego.js`. El profesor puede retirar filas desde «Moderación (profesor)» en la clasificación con su clave de administración. Las cifras se calculan en el dispositivo; el servidor limita subidas anormales, así que es orientativo, no a prueba de trampas.

## Identidad visual (v20)

Titulares en Bricolage Grotesque (variable, ancho 75-100 %, `fonts/bricolage-latin-wdth-normal.woff2`, licencia OFL), texto de estudio en Spectral e interfaz en Inter. Paleta: ciruela (`--green`, la marca), lima (`--hl`, el resaltador), violeta (`--gold`), tinta y papel; el verde queda solo para «acierto» (`--ok`). Se descartó azul + rojo porque, con luminancias casi iguales (razón 1,9), vibran; ciruela y lima tienen una razón de luminancia de ≈11 y no vibran. Todo lo visual de esta capa está en `css/identidad.css`, que se carga la última y pisa a `style.css` y `juego.css`. La portada usa un índice numerado en lugar de tarjetas; los textos de las vistas están en `index.html` y `js/juego.js`.

## Buscador y línea del tiempo (v20)

`js/buscar.js` es el buscador general (botón de la cabecera, Ctrl K): secciones, artistas, obras y términos. `js/tiempo.js` dibuja la línea del tiempo de las obras del dossier a partir de `data/tiempo.js` (`window.ARTE_TL = {"o-id": [año, etiqueta|0]}`): varias obras por año, panel con ficha, «Vivían ese año» y «Más de este tema». Para añadir una obra, apunta su año en ese fichero.


## Imágenes

Todas las imágenes están en WebP (obras y fichas a 1280 px como máximo, retratos a 900 px, miniaturas a 360 px). Si se añade una nueva, conviene convertirla igual y subir `VERSION` en `sw.js`.


## Ambigüedad en tests y juegos

Un término se da por válido en una imagen si está enlazado en cualquiera de los dos sentidos (`img` del término o `terms` de la imagen; `core.js` los hace simétricos). Los distractores nunca incluyen un término ni una imagen que el glosario relacione con esa obra por nombre. Si hay varias respuestas válidas, todas se marcan en verde y la explicación es de la que eligió el alumno.

En el móvil el menú es un desplegable por grupos (Estudiar, Practicar, Juegos); al abrirlo se despliega el grupo de la página actual. Las opciones de los tests y juegos evitan términos, obras y artistas que se confundan entre sí (`A.clash`, `A.sameWork`, `A.nameClash` en `core.js`).
