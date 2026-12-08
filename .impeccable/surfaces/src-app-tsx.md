---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface brief: controles por habitación

SCOPE: Interfaz web móvil-first de operación para una residencia inteligente.

AUDIENCE: Residentes de la casa (inferencia explícita a partir del brief). JOB: Ubicar una habitación y accionar sus dispositivos. ACTION: Cambiar de estancia desde un selector rápido y operar el portón, luces o abanico desde la pantalla dedicada de esa habitación. CONTENT: Vestíbulo, sala, comedor, cocina, baño y garaje; seis LED, un abanico y un portón. CONSTRAINTS: React con Vite, TypeScript y Tailwind CSS v4; estados locales de demostración, sin Arduino, servidor, sensores ni reconocimiento de voz. Español, foco visible, controles táctiles, teclado, modo claro/oscuro y movimiento reducido.

## Direction contract

THESIS: Una habitación a la vez da protagonismo a sus controles y reduce el resumen de toda la casa.

OWN-WORLD: Muestrario de mosaicos. Azul cobalto para estructura e ilustración, amarillo para selección y estado activo, base muy clara. Cada ambiente tiene una ilustración SVG vectorial propia y formas geométricas de cerámica; los controles y tabs siguen siendo componentes web familiares.

STORY: La persona elige una habitación, reconoce su ilustración y cambia un dispositivo. La interfaz indica que todo es local y que Arduino aún no está conectado.

FIRST VIEWPORT: En móvil, la entrada toma el ritmo de una app de hogar: encabezado compacto en superficie adaptable, estado de demostración visible, selector horizontal tipo pestañas y una habitación activa. La ilustración SVG propia abre el panel y su lámpara refleja el LED; debajo, cada dispositivo aparece en una tarjeta con icono, estado y control táctil. Fondo azul pálido en tema claro, estructura azul con amarillo para selección y acción; el modo oscuro tiene superficies y texto de alto contraste. La zona de voz indica que la conexión queda pendiente. En escritorio, el selector pasa a navegación lateral y las tarjetas quedan junto a la ilustración.

FORM: Muestrario de mosaicos, posición 4 de siete direcciones propias; seed:38678091c5adfb73. El usuario escogió esta dirección asignada y una habitación por pantalla con selector rápido.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Memorable moment: una línea amarilla sigue la selección de habitación mientras la lámina cambia con un desplazamiento breve. Los controles responden con movimiento de estado discreto; `prefers-reduced-motion` mantiene transiciones estáticas. Pendiente: integración de voz y Arduino.
