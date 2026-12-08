# Residencia inteligente Mobile Controls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Convertir la interfaz a una experiencia móvil-first que muestre una habitación a la vez y permita accionar sus dispositivos con ilustraciones y animación de respuesta.

**Architecture:** React mantiene la habitación seleccionada y los estados locales de demostración. Un selector accesible cambia entre habitaciones; la pantalla enfoca una sola y muestra su ilustración SVG específica junto a los controles. Tailwind CSS v4 aporta utilidades y tokens; las animaciones se reducen o desactivan con `prefers-reduced-motion`.

**Tech Stack:** React, Vite, TypeScript/TSX, Tailwind CSS v4, Lucide React y SVG en línea.

**Spec:** `docs/superpowers/specs/2026-12-01-residencia-inteligente-design.md`

## Global Constraints

- La pantalla móvil presenta una habitación por vez con selector rápido de seis espacios.
- La paleta es azul con acentos amarillos: cobalto `#123f9d`, azul `#2767d6`, amarillo `#ffd447` y base `#f4f7ff`.
- Las acciones solo cambian estado local; Arduino y voz siguen sin conexión.
- La ilustración vectorial corresponde a la habitación seleccionada.
- El movimiento respeta `prefers-reduced-motion`.
- La interfaz continúa en español y mantiene teclado, foco visible y estados legibles sin depender del color.

## Review Focus

- El selector debe cambiar entre las seis habitaciones sin perder el estado local de los dispositivos.
- Vestíbulo, sala, comedor, cocina, baño y garaje deben mostrar únicamente sus controles correctos.
- Un cambio de estancia o de control no debe dejar una animación que desplace o tape las acciones.
- En móvil, el selector y los controles deben seguir siendo legibles y fáciles de tocar.
- Con movimiento reducido, el contenido debe permanecer visible y el cambio de estado seguir siendo perceptible.

---

### Task 1: Enfocar la interfaz en una habitación

**Files:**
- Create: `src/components/RoomSelector.tsx`
- Modify: `src/App.tsx`
- Modify: `src/components/RoomSection.tsx`
- Modify: `src/components/VoicePanel.tsx`
- Modify: `src/index.css`

**Interfaces:**
- `<RoomSelector rooms={rooms} selectedRoomId={string} onSelect={(roomId: string) => void} />` ofrece seis botones accesibles con selección visible.
- `App` guarda `selectedRoomId`, conserva `Record<string, boolean>` para los estados y pasa una sola `Room` activa a `RoomSection`.
- `<RoomSection room={room} states={Record<string, boolean>} recentChange={string | null} onToggle={(deviceId: string) => void} />` presenta los dispositivos de una habitación.

- [x] Añadir estado de habitación seleccionada en `App`, empezando por vestíbulo.
- [x] Crear el selector rápido con botones de nombre e indicador activo amarillo; mantenerlo táctil y navegable por teclado.
- [x] Renderizar una sola `RoomSection` según la habitación activa y conservar los estados de las demás habitaciones.
- [x] Reubicar el panel de voz futuro en la composición móvil sin darle una acción de micrófono.
- [x] Hacer que escritorio conserve el mismo foco de una habitación, con el selector en una columna lateral.

**Resultado:** se cambia de espacio sin ver el inventario completo y sin perder estados.

### Task 2: Añadir ilustraciones SVG de las habitaciones

**Files:**
- Create: `src/components/RoomIllustration.tsx`
- Modify: `src/components/RoomSection.tsx`

**Interfaces:**
- `<RoomIllustration roomId={room.id} />` dibuja una escena geométrica distinta para cada habitación usando solo SVG inline.
- La ilustración es decorativa (`aria-hidden`); el título y los controles proveen los nombres accesibles.

- [x] Crear cinco variantes reconocibles y simples: entrada/puerta, sala con abanico, comedor, cocina y baño.
- [x] Usar azul como base y amarillo como acento, sin añadir mediciones o datos de sensores.
- [x] Colocar la ilustración de la habitación seleccionada antes de sus controles y conservar proporciones en móvil.

**Resultado:** cada pantalla tiene un recurso propio que ayuda a reconocer la estancia sin reemplazar sus controles.

### Task 3: Aplicar el muestrario azul/amarillo y las animaciones

**Files:**
- Modify: `src/index.css`
- Modify: `src/components/DeviceControl.tsx`
- Modify: `src/components/RoomSelector.tsx`
- Modify: `src/components/RoomIllustration.tsx`
- Modify: `src/components/RoomSection.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- El selector recibe `selectedRoomId`; su línea amarilla sigue la selección.
- Los controles y la ilustración reciben estados locales; puerta y abanico solo animan según su estado real.
- La transición entre habitaciones no altera los manejadores ni los estados.

- [x] Sustituir los tokens y estilos verdes actuales por la paleta azul y amarilla aprobada.
- [x] Animar brevemente el cambio de habitación y la marca de selección; mantener el contenido visible durante la transición.
- [x] Animar encendido de luces, giro del abanico y apertura/cierre de puerta de forma ligada al estado real de demostración.
- [x] Incluir reglas `prefers-reduced-motion` que eliminen desplazamientos, giros y destellos sin esconder contenido.
- [x] Mantener nombres accesibles, anuncios con habitación/dispositivo/estado y el aviso de demo local.

**Resultado:** interfaz móvil-first con identidad de mosaico, estados claros y movimiento breve que responde a la acción.

### Task 4: Mover el control del portón al garaje

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/data/rooms.ts`
- Modify: `src/components/DeviceControl.tsx`
- Modify: `src/components/RoomIllustration.tsx`
- Modify: `src/components/RoomSection.tsx`
- Modify: `src/index.css`

**Interfaces:**
- `DeviceKind` incluye `gate`; `RoomId` incluye `garage`.
- Vestíbulo contiene solo su LED. Garaje contiene LED y portón, y la escena de garaje representa el portón.

- [x] Eliminar la puerta del vestíbulo y añadir el garaje al selector con LED y portón.
- [x] Etiquetar y anunciar el dispositivo de garaje como portón abierto/cerrado.
- [x] Crear una ilustración propia de garaje y enlazar la animación del portón con su estado local.

**Resultado:** vestíbulo y garaje muestran sus controles correctos.

### Task 5: Añadir el modo oscuro

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/index.css`
- Modify: `src/components/Icon.tsx`
- Modify: `index.html`

**Interfaces:**
- Un botón con nombre accesible alterna el tema y actualiza `data-theme` en el documento.
- Los tokens del tema gobiernan fondo, superficies, texto, bordes y controles en claro y oscuro.

- [x] Añadir el control de tema en el encabezado con icono de sol/luna y estado accesible.
- [x] Definir tokens de tema oscuro manteniendo legibles los controles, selector, voz e ilustraciones.
- [x] Respetar movimiento reducido y conservar el tema elegido durante la sesión.

**Resultado:** modo oscuro activable desde la interfaz sin perder contraste ni estados.

### Task 6: Reflejar el LED en cada ilustración

**Files:**
- Modify: `src/components/RoomSection.tsx`
- Modify: `src/components/RoomIllustration.tsx`
- Modify: `src/index.css`

**Interfaces:**
- `<RoomIllustration roomId={room.id} lightOn={boolean} ... />` recibe el estado del LED de su habitación.
- La luminaria SVG muestra estados encendido/apagado, independiente del tema de color.

- [x] Añadir un punto de luz reconocible a las seis escenas SVG.
- [x] Vincular su brillo/color únicamente al estado local del LED correspondiente.
- [x] Mantener movimiento reducido sin ocultar la diferencia entre apagado y encendido.

**Resultado:** las ilustraciones confirman visualmente el estado de cada LED.

## Alcance de verificación

No se agregarán ni ejecutarán pruebas automatizadas en esta etapa.
