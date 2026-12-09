<div align="center">
  <img src="assets/nacho-silhouette.png" alt="Nashao, el gato negro de ojos dorados que inspira el proyecto" width="220">

# NASHAO · Baraja Española

**Un espacio para explorar símbolos, escuchar tu intuición y escribir tu propio recorrido.**

48 cartas · Rituales interactivos · Carta natal · Diario personal

</div>

NASHAO es una experiencia web en español inspirada en la baraja española y en Nashao, el gato negro que acompaña el proyecto. Reúne un explorador de cartas, lecturas para la reflexión y un diario que se guarda en tu navegador.

## Empezar en un minuto

Necesitas Git y Python 3. No requiere instalar paquetes, configurar una base de datos ni añadir claves de API.

```bash
git clone https://github.com/Kora-kd/Baraja_Espanola_tarot.git
cd Baraja_Espanola_tarot
python3 -m http.server 8000 --bind 127.0.0.1
```

Abre [http://localhost:8000](http://localhost:8000). Para detener el servidor, pulsa `Ctrl+C` en la terminal.

> Si estás revisando un pull request, cambia primero a la rama que contiene sus mejoras. El comando anterior descarga la rama predeterminada del repositorio.

Usa un servidor HTTP: abrir `index.html` mediante `file://` no permite ejecutar correctamente los módulos y el acceso sin conexión.

## Qué puedes hacer

| Experiencia | Funciones |
| --- | --- |
| **Explorar el mazo** | Consulta 12 cartas por palo —Espadas, Oros, Copas y Bastos—, selecciona una directamente y alterna entre derecho e invertido. |
| **Leer con detalle** | Encuentra significado general, amor, trabajo, posibles bloqueos, consejos, preguntas y una práctica personal. |
| **Abrir un ritual** | Baraja, elige una carta o revela una tirada de **Situación · Desafío · Consejo**. |
| **Relacionar las cartas** | Lee una síntesis según la posición, el palo y la orientación, con una práctica para las próximas 24 horas. |
| **Descubrir tu carta natal** | Introduce una fecha y consulta la carta, fortalezas simbólicas, desafíos y explicación del cálculo. |
| **Conservar tu recorrido** | Guarda hasta 100 consultas, edita notas y recupera una eliminación con «Deshacer» mientras el control siga disponible. |
| **Llevarte el diario** | Descarga una copia JSON o importa una copia válida, conservando las consultas existentes y evitando duplicados por identificador. |

Las lecturas se elaboran localmente a partir de 48 textos narrativos originales y reglas de composición. Cada carta parte de una escena concreta, abre una tensión y propone un gesto y una pregunta; los significados simbólicos siguen disponibles en el modelo de datos. No usan un servicio de IA ni envían tus consultas a un servidor. Son propuestas de reflexión simbólica, no predicciones de acontecimientos.

## Una atmósfera que puedes controlar

El fondo tiene estrellas titilantes y constelaciones decorativas. Nashao balancea la cola, inclina suavemente la cabeza, mira las cartas y parpadea; el cuerpo permanece sentado.

En **Ritual → Ambiente y movimiento** puedes regular la intensidad del cielo o pausar las animaciones. La página respeta `prefers-reduced-motion`. El sonido se activa solo si lo eliges y se genera en el navegador.

El diseño se adapta a móvil y escritorio e incluye foco visible, enlace para saltar al contenido, navegación de los palos con flechas y cierre del menú con `Escape`.

## Cómo se calcula la carta natal

El método de NASHAO combina una reducción numérica con el palo asociado al signo:

1. Suma los dígitos de la fecha de nacimiento.
2. Si el resultado supera 12, vuelve a sumar sus dígitos hasta obtener un número entre 1 y 12.
3. Determina el signo por día y mes y elige su palo: Aire → Espadas, Tierra → Oros, Agua → Copas y Fuego → Bastos.
4. Selecciona ese número dentro del palo; 1 es As, 10 Sota, 11 Caballo y 12 Rey.

**Ejemplo: 12/05/1986**

```text
1 + 2 + 0 + 5 + 1 + 9 + 8 + 6 = 32
3 + 2 = 5
Tauro → Tierra → Oros
Resultado: 5 de Oros
```

Es un método simbólico propio de esta experiencia con baraja española; no equivale al cálculo tradicional de arcanos mayores del tarot. Las fechas imposibles o futuras se rechazan.

## Tu diario y tus datos

El diario, el progreso y las preferencias de ambiente se guardan mediante `localStorage`, en el navegador y origen que utilizas. No hay cuentas ni sincronización automática entre dispositivos. Borrar los datos del sitio puede eliminar esas consultas.

Para conservarlas, entra en **Diario → Descargar mi diario**. En otro navegador, usa **Recuperar una copia** para importar el JSON. La importación valida el formato, las cartas, las fechas y el tamaño; admite archivos de hasta 2 MB y un máximo combinado de 100 consultas. Las notas admiten hasta 1.000 caracteres.

La página solicita las tipografías de Google Fonts cuando hay conexión; el contenido y las imágenes de NASHAO se sirven desde el propio sitio. Sin conexión, puede utilizar las fuentes alternativas del sistema.

## Instalar y usar sin conexión

NASHAO incluye un manifiesto de aplicación y un service worker. Tras una primera carga completa, el contenido local queda disponible sin conexión. Comprueba el mensaje de disponibilidad al final de la página antes de desconectarte.

- **Android y navegadores compatibles:** usa «Instalar NASHAO» cuando aparezca o la opción de instalación del navegador.
- **iPhone y Safari:** Compartir → Añadir a pantalla de inicio.
- **Desarrollo local:** `localhost` permite probar el service worker.
- **Publicación:** utiliza alojamiento estático con HTTPS. Para abrirlo desde un teléfono necesitas una dirección accesible desde ese dispositivo; su `localhost` no es el de tu computadora.

Los módulos y estilos usan identificadores de versión para evitar mezclar ediciones antiguas con nuevas. Durante el desarrollo, las peticiones intentan obtener la versión de la red y usan la copia local cuando la red falla. Si cambias la lista de archivos que necesita la aplicación sin conexión, actualiza `ASSETS` y la versión de caché en `sw.js`.

## Organización del código

| Archivo o carpeta | Responsabilidad |
| --- | --- |
| `index.html` | Secciones, formularios, controles y capas SVG del gato animado. |
| `styles.css` | Diseño adaptable, estados de foco y animaciones. |
| `app.js` | Explorador, calculadora e integración de la interfaz. |
| `mockData.js` / `meanings.js` | Datos de las 48 cartas e interpretaciones individuales. |
| `letters.js` / `analysis.js` | Textos narrativos originales y composición de lecturas de una o tres cartas. |
| `card-light.js` | Reflejo y destello interactivo al pasar el puntero por las cartas. |
| `arcanoCalculator.js` | Validación de fechas, signo y reducción numérica. |
| `experience.js` | Ritual, sonido, diario y transferencia de copias. |
| `cosmos.js` / `environment.js` | Cielo animado, preferencias de ambiente e instalación. |
| `sw.js` / `manifest.webmanifest` | Caché para uso sin conexión y configuración de la aplicación instalable. |
| `assets/` | Arte realista, 48 cartas SVG con imágenes embebidas, iconos y recursos de Nashao. |
| `revision-cartas.html` | Galería por palos con ampliación para revisar las 48 cartas. |
| `scripts/rebuild_deck.py` / `scripts/slice_deck.swift` | Reconstrucción de cartas a partir del atlas con recortes exactos en macOS. |
| `tests/core.test.mjs` | Comprobaciones de cálculo, contenido, análisis y copias del diario. |

La aplicación ejecuta los archivos **JavaScript** directamente, mediante módulos ES. Los archivos TypeScript existentes son auxiliares y no constituyen un proceso de compilación completo: `app.ts` no reproduce toda la interfaz de `app.js`. No recompiles los `.ts` sobre los `.js` sin unificar antes ambas versiones.

## Verificación

Para ejecutar las comprobaciones necesitas Node.js con el ejecutor de pruebas integrado:

```bash
node --test tests/core.test.mjs
```

Antes de proponer cambios, revisa también en el navegador:

- Selección de palo, carta y orientación.
- Revelación de una y tres cartas, incluidos sus análisis y guardado.
- Carta natal, por ejemplo `12/05/1986 → 5 de Oros`.
- Edición, exportación e importación del diario sin duplicados.
- Menú móvil, teclado, pausa de animaciones y movimiento reducido.
- Recarga sin servidor disponible después de descargar la caché.

Las comprobaciones de teclado, semántica y colores principales no sustituyen una auditoría completa con lectores de pantalla y dispositivos reales.

La procedencia del arte y el prompt están en [`assets/cartas/ARTWORK.md`](assets/cartas/ARTWORK.md); las decisiones y referencias editoriales, en [`docs/voz-editorial.md`](docs/voz-editorial.md).

## Colaborar

Crea una rama o un fork, realiza cambios con un alcance claro y abre un pull request contra `main`. Incluye qué cambia, cómo probarlo y capturas si afecta a la interfaz. Conserva la identidad visual y documenta cualquier cambio del método de cálculo o del formato del diario.

## Créditos

Proyecto original de **Kora Chantal («Francis Díaz»)**, en [Kora-kd/Baraja_Espanola_tarot](https://github.com/Kora-kd/Baraja_Espanola_tarot).

**Nashao** es el gato negro que inspira y acompaña esta experiencia.
