# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React con Vite, TypeScript (`.tsx`) y Tailwind CSS.

## Users

Supuesto basado en el brief: las personas que habitan la residencia y necesitan consultar o controlar sus componentes electrónicos.

## Product Purpose

Interfaz web de una residencia inteligente para consultar y controlar luces, un abanico, la puerta del vestíbulo y el portón del garaje. La experiencia contempla control manual y por voz. El éxito significa poder ubicar una habitación y entender qué dispositivos pueden controlarse allí.

## Positioning

La residencia combina órdenes por voz en el módulo Elechouse y control remoto desde una aplicación web. Un puente en una computadora Windows comunica la web con el Arduino Uno por USB; Supabase recibe órdenes y sincroniza estados.

## Operating Context

La residencia está organizada en vestíbulo, sala, comedor, cocina, baño y garaje. Cloudflare Pages sirve la web; Supabase presta la API y almacena órdenes y estados; una computadora Windows encendida, conectada a internet y al Arduino ejecuta el puente local.

## Capabilities and Constraints

- Vestíbulo: encender/apagar LED.
- Sala: encender/apagar LED y abanico.
- Comedor, cocina y baño: encender/apagar LED.
- Garaje: abrir/cerrar portón y encender/apagar LED.
- El control remoto funciona mientras la computadora puente, el Arduino y la conexión a internet estén disponibles; si no, las órdenes nuevas se rechazan.
- La demo no requiere inicio de sesión: quien pueda abrir la URL pública puede controlar todos los dispositivos. No está destinada a controlar un acceso físico real.
- La voz sigue siendo reconocida localmente por Elechouse; la web recibe sus cambios a través del puente.
- El estado del portón corresponde a la última orden reportada, no a una lectura de sensores.
- La interfaz prioriza móviles y permite enfocar una habitación a la vez mediante un selector rápido.

## Evidence on Hand

La única información confirmada es el inventario de espacios y dispositivos del brief. No se han proporcionado nombre de marca, identidad gráfica, datos reales de sensores ni hardware conectado.

## Product Principles

- Organizar los controles por habitación.
- Mostrar de forma comprensible el estado actual de cada dispositivo.
- Mostrar el estado del puente y del Arduino y distinguir la desconexión de un estado apagado.

## Brand Commitments

- Para esta interfaz web: azul con acentos amarillos.
