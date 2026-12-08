# Diseño: frontend de residencia inteligente

## Intención

Crear la primera interfaz web de una residencia controlada manualmente y, en una etapa futura, por voz. Sus residentes necesitan ver el estado de las habitaciones y encontrar enseguida sus controles. La primera versión es una demostración del frontend: no se conecta al Arduino ni acciona hardware.

## Objetivos

- Priorizar móvil y presentar una habitación por pantalla con selector rápido entre vestíbulo, sala, comedor, cocina, baño y garaje.
- Permitir activar y desactivar localmente los seis LED, el abanico de la sala y el portón del garaje desde la habitación correspondiente.
- Ofrecer un control manual de modo oscuro y mostrar una luminaria en cada ilustración que refleje el estado del LED de esa habitación.
- Mostrar con claridad que los estados son demostrativos y que aún no hay conexión física.
- Dejar la voz visible como capacidad futura, sin solicitar micrófono ni fingir que reconoce comandos.
- Usar ilustraciones propias de cada habitación y animaciones breves para navegación y confirmación de acciones.
- Funcionar en escritorio y móvil, en español y con teclado.

## Fuera de alcance

Servidor, Arduino, sensores, reconocimiento de voz, autenticación, escenas automatizadas e historial persistente. No se mostrarán mediciones ni datos de sensores que el proyecto no ha proporcionado.

## Restricciones confirmadas

- Plataforma: web.
- Stack elegido: React con Vite, TypeScript (`.tsx`) y Tailwind CSS.
- Dirección visual fijada por el usuario: interfaz azul con acentos amarillos.
- Público: se infiere del brief que son residentes de la casa.
- La pantalla debe dar el mismo peso conceptual al control web y por voz; por ahora, el control web es funcional y la zona de voz anuncia que la integración queda pendiente.
- No hay marca, nombre, identidad visual ni datos reales definidos.

## Enfoques considerados

### Organización de la pantalla

1. **Una habitación por pantalla con selector rápido — elegida por el usuario.** Da prioridad a los controles del espacio actual y permite cambiar de habitación desde un selector siempre visible.
2. **Lista vertical de todas las habitaciones.** Mantendría todo disponible en un solo desplazamiento, pero conservaría el resumen que el usuario quiere reducir.
3. **Abrir una ficha después de elegir una habitación.** Deja una cuadrícula de entrada, pero añade un paso antes de llegar a los controles.

### Mundo visual

1. **Muestrario de mosaicos — dirección asignada y elegida por el usuario.** Cada habitación ocupa una lámina visual propia, con geometría de cerámica azul y una señal amarilla de selección. El selector sigue siendo una navegación estándar de botones; el muestrario aporta paleta, ritmo, ilustraciones y una pequeña línea de “boquilla” amarilla que recorre la selección. El usuario aprobó esta dirección en la ronda visual. Riesgo: los motivos pueden distraer si compiten con las acciones.
2. **Ruta de la casa.** Una línea de orientación enlaza las seis habitaciones y marca la activa. Es clara y familiar, aunque puede devolver demasiado peso al resumen.
3. **Señalética de viaje.** Rótulos amarillos de alto contraste identifican rápidamente habitación y acciones, aunque llevan la asociación hacia un aeropuerto y lejos del hogar.

La exploración del catálogo visual se degradó y no devolvió alternativas verificables. La ronda mostró únicamente la dirección asignada y la posibilidad de volver a pedir otra ronda; el usuario eligió la asignada.

Para llegar a esta dirección se compararon siete sistemas del mundo doméstico: (1) un mapa residencial impreso, por su ruta legible entre espacios; (2) un manual ilustrado de electrodomésticos, por sus diagramas directos; (3) placas esmaltadas de un directorio vecinal, por sus rótulos duraderos; (4) un catálogo físico de muestras cerámicas, por la paleta azul/amarilla y una muestra por ambiente —asignado—; (5) etiquetas botánicas, por sus identificadores compactos; (6) señalética pública serigrafiada, por sus nombres de gran formato; y (7) un clasificador de archivo doméstico, por sus separadores táctiles. Cubren papel impreso, cerámica, esmalte, señal pública y material vegetal. La escena física del producto es el muestrario de acabados abierto sobre una mesa; su antecedente pre-web es el catálogo encuadernado de muestras. El catálogo automático no estuvo disponible, por lo que no se presentaron sus alternativas como una ronda completa.

## Experiencia propuesta

La primera pantalla móvil inicia en el vestíbulo, con el título “Mi casa”, un selector de seis habitaciones y una marca visual amarilla sobre la habitación activa. Debajo aparece una ilustración SVG exclusiva del espacio y sus dispositivos con controles táctiles grandes: LED en el vestíbulo; LED y abanico en la sala; LED en comedor, cocina y baño; LED y abrir/cerrar portón en el garaje. La navegación es un conjunto estándar de botones/tabs, no un mosaico que esconda las acciones. En escritorio, el mismo selector puede pasar a una columna lateral y deja el espacio actual como único foco principal.

Un indicador de demo muestra “Arduino sin conexión”. El control por voz queda visible como capacidad futura, sin micrófono ni acción falsa. Cada habitación recibe un dibujo vectorial propio en azul; una línea amarilla marca la estancia activa. La lámpara dibujada en cada escena refleja el estado local de su LED. Un control permite alternar entre tema claro y oscuro. Los controles se apilan bajo la ilustración con nombre, estado y acción explícitos.

Al cambiar de habitación, la lámina entra con un desplazamiento corto y la línea amarilla sigue la selección. Encender una luz produce un breve destello amarillo; el abanico gira mientras está activo y la puerta anima su apertura/cierre. Todos los efectos respetan `prefers-reduced-motion`. Al cambiar un control, React actualiza su estado local y el texto accesible anuncia habitación, dispositivo y estado. Recargar restablece la demo.

## Contrato de aceptación

- Todos los dispositivos descritos aparecen bajo la habitación correcta y pueden cambiar su estado de demostración.
- El vestíbulo no contiene un control de puerta y el garaje controla el portón y su LED.
- El modo oscuro puede activarse y desactivarse, y la lámpara de cada escena sigue el LED de su habitación.
- El diseño permite distinguir estados activos e inactivos sin depender solo del color.
- No se afirma que el Arduino o el micrófono estén conectados.
- La vista es móvil-first y ofrece foco visible, controles táctiles y navegación por teclado.
- Las ilustraciones son recursos vectoriales propios; no requieren fuentes externas ni fotografías inventadas.
- La compilación se apoya en React, Vite, TypeScript y Tailwind CSS; no requiere servidor para demostrar la interacción.
