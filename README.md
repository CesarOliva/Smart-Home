<p align="center">
  <img src="docs/readme/banner.jpg" alt="Smart Home: la casa responde" width="100%">
</p>

# Smart Home

**La casa responde.** Interfaz web para consultar y controlar las luces, el abanico y el portón de una residencia, organizada por espacios y con control por voz local.

![Estado](https://img.shields.io/badge/estado-demo%20con%20hardware-orange)
![React](https://img.shields.io/badge/React-19-61DAFB)
![Vite](https://img.shields.io/badge/Vite-7-646CFF)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Edge%20Functions-3ECF8E)
![Node.js](https://img.shields.io/badge/Node.js-20-5FA04E)
![Arduino](https://img.shields.io/badge/Arduino-Uno-00979D)

> **Demo pública sin autenticación.** Cualquier persona con la URL puede enviar órdenes mientras el puente y el Arduino estén en línea. No está pensada para controlar un acceso físico real. El estado del portón corresponde a la última orden reportada, no a una lectura de sensores.

La aplicación reúne los ocho controles de la casa en seis espacios: vestíbulo, sala, comedor, cocina, baño y garaje. La web envía las órdenes a Supabase; un puente local las reclama y las escribe por USB al Arduino, que acciona luces, abanico y portón. Las órdenes de voz se reconocen localmente en el módulo Elechouse y el puente reporta los cambios de vuelta a la web.

## Capturas

| Vestíbulo | Sala |
| :---: | :---: |
| [![Vestíbulo](docs/readme/01-vestibulo.jpg)](docs/readme/01-vestibulo.jpg) | [![Sala](docs/readme/02-sala.jpg)](docs/readme/02-sala.jpg) |
| LED de entrada encendido y estado de la casa conectada. | LED y abanico encendidos; el abanico gira en la ilustración. |

| Comedor | Cocina |
| :---: | :---: |
| [![Comedor](docs/readme/03-comedor.jpg)](docs/readme/03-comedor.jpg) | [![Cocina](docs/readme/04-cocina.jpg)](docs/readme/04-cocina.jpg) |
| La ilustración y el interruptor reflejan el estado del LED. | Los controles cambian entre encendido y apagado. |

| Baño | Garaje |
| :---: | :---: |
| [![Baño](docs/readme/05-bano.jpg)](docs/readme/05-bano.jpg) | [![Garaje](docs/readme/06-garaje.jpg)](docs/readme/06-garaje.jpg) |
| Una habitación a la vez, con su propio dibujo vectorial. | LED encendido y portón abierto con acción para cerrarlo. |

<p align="center">
  <a href="docs/readme/07-modo-oscuro.jpg"><img src="docs/readme/07-modo-oscuro.jpg" alt="Tema oscuro de la residencia inteligente" width="82%"></a><br>
  <em>Modo oscuro: la misma interfaz con contraste y estados legibles.</em>
</p>

<p align="center">
  <a href="docs/readme/08-movil.jpg"><img src="docs/readme/08-movil.jpg" alt="Vista móvil de la residencia inteligente" width="32%"></a><br>
  <em>Vista móvil: selector horizontal, una habitación por pantalla y controles táctiles.</em>
</p>

Las capturas de escritorio se tomaron a 1440 × 900 px y la móvil a 390 × 844 px, con el puente simulado para mostrar la casa conectada. En el sitio público, la casa aparece desconectada mientras el puente y el Arduino no estén en línea.

## Qué incluye

- **Una casa, seis espacios:** navegación por vestíbulo, sala, comedor, cocina, baño y garaje.
- **Ocho controles:** seis luces LED, el abanico de la sala y el portón del garaje.
- **Estado remoto:** la web consulta la API cada dos segundos en primer plano y cada seis en segundo plano.
- **Control por voz local:** el módulo Elechouse reconoce las órdenes dentro de casa; no requiere micrófono ni nube.
- **Puente USB:** proceso Node.js que reclama órdenes, escribe al Arduino y reporta cada cambio de estado.
- **Seguridad de la cola:** una orden pendiente por dispositivo, vencimiento a los 15 segundos y límite de una orden pública cada 500 ms.
- **Casa desconectada:** si el puente o el Arduino no responden, la interfaz deshabilita los controles y rechaza órdenes nuevas.
- **Ilustraciones propias:** cada habitación tiene una escena SVG; la lámpara, el abanico y el portón animan según su estado.
- **Tema claro y oscuro:** se conserva durante la sesión y respeta el contraste de controles y textos.
- **Accesibilidad:** navegación por teclado, foco visible, anuncios `aria-live` y movimiento reducido con `prefers-reduced-motion`.
- **Móvil primero:** una habitación por pantalla y selector rápido de espacios.

## Cómo funciona

1. **La web consulta el estado.** `GET /state` devuelve los ocho dispositivos y si el puente está en línea.
2. **El usuario envía una orden.** `POST /command` encola `{ deviceId, state }` en Supabase.
3. **El puente la reclama.** Cada dos segundos llama a `/claim`, recibe la orden pendiente y escribe `SET <device-id> <0|1>` al Arduino por serial a 115200 baudios.
4. **El Arduino ejecuta y reporta.** Responde `STATE <device-id> <0|1>`; el puente lo publica con `/report` y la web refleja el nuevo estado.
5. **La voz viaja por el mismo camino.** El Elechouse reconoce la orden localmente, el Arduino la ejecuta y el puente reporta el cambio. Si se corta internet, el control por voz sigue funcionando dentro de casa.

Supabase solo acepta órdenes si el puente reportó el USB conectado en los últimos 45 segundos. Si el puente está apagado, la web muestra la casa desconectada y rechaza los comandos remotos.

## Espacios y dispositivos

| Espacio | Dispositivos | IDs |
| --- | --- | --- |
| Vestíbulo | LED | `entry-light` |
| Sala | LED y abanico | `living-light`, `fan` |
| Comedor | LED | `dining-light` |
| Cocina | LED | `kitchen-light` |
| Baño | LED | `bathroom-light` |
| Garaje | LED y portón | `garage-light`, `garage-gate` |

El garaje usa un servo para el portón y el abanico se controla con PWM sobre un TB6612FNG. Las luces y el servo se distribuyen en un PCA9685. El firmware también implementa la secuencia de voz: acción, dispositivo o habitación, y confirmación.

## Stack tecnológico

| Capa | Tecnología | Uso |
| --- | --- | --- |
| Frontend | React 19 · TypeScript 5.8 · Vite 7 | Interfaz, estado y compilación. |
| Diseño | Tailwind CSS 4 · Lucide React | Tokens, composición, iconos y temas. |
| API remota | Supabase Postgres · Edge Functions (Deno) | Estados, cola de órdenes, heartbeat y permisos. |
| Puente local | Node.js 20 · SerialPort | Comunicación entre Supabase y el Arduino por USB. |
| Hardware | Arduino Uno · Elechouse VR V3.1 · PCA9685 · TB6612FNG | Voz, luces, abanico y portón. |
| Despliegue | Cloudflare Pages | Sitio público con build de Vite. |

## Requisitos

- **Node.js 20 o superior** y npm.
- **Supabase** con la migración aplicada y la función `control` desplegada para el control remoto.
- **Arduino Uno** con el firmware de `arduino/code.ino` y el hardware conectado.
- **Módulo Elechouse V3.1** con los registros de voz cargados para el control local.
- Una computadora con el puente en ejecución, conectada al Arduino por USB y a internet. La configuración actual usa Windows y un puerto `COM`.

## Desarrollo local

Crea el archivo de variables del frontend a partir de la plantilla:

```powershell
Copy-Item .env.example .env
```

Completa las variables con la URL de la función y la publishable key de Supabase:

```dotenv
VITE_CONTROL_API_URL=https://TU_PROJECT_REF.supabase.co/functions/v1/control
VITE_SUPABASE_PUBLISHABLE_KEY=TU_PUBLISHABLE_KEY
```

Instala dependencias e inicia Vite:

```powershell
npm install
npm run dev
```

Abre <http://localhost:5173>. Sin las variables, la interfaz carga en estado **Servicio sin configurar** y no puede enviar órdenes remotas.

## Puente y Arduino

Configura el puente con la URL de la API, la publishable key, el token privado y el puerto serial:

```powershell
Copy-Item bridge/.env.example bridge/.env
```

```dotenv
CONTROL_API_URL=https://TU_PROJECT_REF.supabase.co/functions/v1/control
SUPABASE_PUBLISHABLE_KEY=TU_PUBLISHABLE_KEY
BRIDGE_TOKEN=UN_TOKEN_LARGO_Y_ALEATORIO
SERIAL_PORT=COM3
SERIAL_BAUD_RATE=115200
```

Instala y arranca el puente:

```powershell
cd bridge
npm install
npm start
```

También puedes iniciarlo desde la raíz con `npm run bridge`. El puente espera que el Arduino envíe `READY` y los ocho estados iniciales; si no lo consigue, reporta el puente como desconectado y reintenta.

Para el firmware, abre `arduino/code.ino` en Arduino IDE, selecciona la placa **Arduino Uno**, escoge el puerto correspondiente y súbelo. El monitor serial debe configurarse a **115200 baudios**.

## Supabase y despliegue

La guía completa está en [`docs/control-remoto.md`](docs/control-remoto.md). El resumen es:

```powershell
npx supabase login
npx supabase link --project-ref TU_PROJECT_REF
npx supabase db push
npx supabase functions deploy control
npx supabase secrets set "BRIDGE_TOKEN=TU_TOKEN"
```

En Cloudflare Pages, configura el proyecto con comando de compilación `npm run build`, directorio de salida `dist` y las mismas variables `VITE_CONTROL_API_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con recarga en caliente. |
| `npm run build` | Valida TypeScript y compila a `dist/`. |
| `npm run preview` | Sirve el build de producción. |
| `npm run bridge` | Inicia el puente Node.js desde la raíz. |

No hay scripts de test o lint configurados; la verificación actual es `npm run build`.

## Estructura

```text
.
├── arduino/
│   └── code.ino                  firmware, voz local y protocolo serial
├── bridge/
│   ├── src/index.mjs             puente Supabase ↔ Arduino por USB
│   └── .env.example
├── docs/
│   ├── control-remoto.md         Supabase, puente y Cloudflare Pages
│   ├── readme/                   banner y capturas del README
│   └── superpowers/              spec y plan de implementación
├── src/
│   ├── components/               selector, controles, ilustraciones y voz
│   ├── data/rooms.ts             espacios y dispositivos
│   ├── hooks/useRemoteControl.ts API, estados y órdenes pendientes
│   ├── App.tsx                   composición y tema
│   └── index.css                 tokens, temas y animaciones
├── supabase/
│   ├── functions/control/        Edge Function de la API
│   └── migrations/               tablas, RLS y funciones SQL
├── PRODUCT.md
├── README.md
└── package.json
```

## Estado y documentación

La interfaz, el puente, el firmware y la API están implementados. El sitio público vive en <https://smart-home-1om.pages.dev/> y puede aparecer desconectado cuando la computadora puente no está encendida o el Arduino no está conectado.

- [`docs/control-remoto.md`](docs/control-remoto.md): configuración de Supabase, puente USB y despliegue.
- [`PRODUCT.md`](PRODUCT.md): propósito, usuarios y restricciones del producto.
- [`docs/superpowers/specs/2026-12-01-residencia-inteligente-design.md`](docs/superpowers/specs/2026-12-01-residencia-inteligente-design.md): diseño de la interfaz.
- [`docs/superpowers/plans/2026-12-01-residencia-inteligente.md`](docs/superpowers/plans/2026-12-01-residencia-inteligente.md): plan de implementación.

## Alcance y seguridad

- La web pública no pide inicio de sesión: quien tenga la URL puede controlar los actuadores mientras el puente esté conectado.
- Las rutas del puente (`claim`, `heartbeat`, `report`) exigen `BRIDGE_TOKEN`; Supabase valida ese token del lado del servidor.
- No hay sensores de posición ni de consumo: los estados reflejan la última orden confirmada por el Arduino.
- El portón se mueve con un servo y no tiene detección de obstáculos; no debe usarse como acceso físico real.
- Las ilustraciones SVG son propias y los iconos provienen de Lucide React.

## Licencia

Proyecto personal de demostración. No hay una licencia comercial definida.
