# Control remoto

La aplicación pública usa Supabase para órdenes y estados. El puente corre en la computadora Windows conectada al Arduino Uno; el Uno conserva el protocolo Serial a 115200 baudios.

## Supabase

1. Crea un proyecto de Supabase y copia su `project ref`, URL y publishable key.
2. En PowerShell, desde la raíz del proyecto, enlaza el CLI, aplica la migración y despliega la función:

   ```powershell
   npx supabase login
   npx supabase link --project-ref TU_PROJECT_REF
   npx supabase db push
   npx supabase functions deploy control
   ```

3. Genera el token privado del puente y guárdalo como secreto de Supabase:

   ```powershell
   $tokenBytes = New-Object byte[] 32
   $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
   $rng.GetBytes($tokenBytes)
   $rng.Dispose()
   $bridgeToken = [Convert]::ToBase64String($tokenBytes)
   npx supabase secrets set "BRIDGE_TOKEN=$bridgeToken"
   ```

   `SUPABASE_SERVICE_ROLE_KEY` lo proporciona Supabase al runtime de la función. No lo copies al frontend ni al puente.

## Puente USB

1. Copia `bridge/.env.example` a `bridge/.env` y configura la URL de la función, publishable key, el token generado y el puerto COM del Uno.
2. Instala e inicia el puente:

   ```powershell
   cd bridge
   Copy-Item .env.example .env
   npm.cmd install
   npm.cmd start
   ```

   Usa el número de puerto COM que aparece para el Uno en el Administrador de dispositivos. Deja esta ventana y la computadora encendidas mientras quieras controlar la casa a distancia. El puente se reconecta si el cable o internet se interrumpen.

## Cloudflare Pages

Configura el proyecto de Pages con raíz del repositorio, comando de compilación `npm run build` y directorio de salida `dist`. Define estas variables de compilación:

- `VITE_CONTROL_API_URL`: `https://TU_PROJECT_REF.supabase.co/functions/v1/control`
- `VITE_SUPABASE_PUBLISHABLE_KEY`: la publishable key del proyecto.

Para desarrollo local, copia `.env.example` a `.env` y configura los mismos valores. La API debe quedar disponible por HTTPS para que el teléfono pueda abrirla.

## Acceso y comportamiento

La página y la ruta de órdenes no requieren iniciar sesión: cualquier persona que encuentre la URL podrá controlar los actuadores mientras el puente esté conectado. La ruta del puente sí requiere `BRIDGE_TOKEN`. Supabase rechaza órdenes cuando el puente no reporta el USB activo, limita una orden pendiente por dispositivo y vence órdenes a los 15 segundos. La web consulta estados cada dos segundos en primer plano y cada seis segundos en segundo plano.

Si se corta internet, el control local por voz continúa; la interfaz web muestra la casa desconectada y las órdenes remotas nuevas se rechazan.
