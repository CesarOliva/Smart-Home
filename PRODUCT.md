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

La residencia combina control desde una aplicación web con control por voz, usando Arduino para accionar componentes electrónicos. La conexión con el hardware y la voz se integrará más adelante.

## Operating Context

La residencia está organizada en vestíbulo, sala, comedor, cocina, baño y garaje. En esta etapa se desarrolla únicamente el frontend; los controles tendrán estados de demostración y no accionarán hardware.

## Capabilities and Constraints

- Vestíbulo: encender/apagar LED.
- Sala: encender/apagar LED y abanico.
- Comedor, cocina y baño: encender/apagar LED.
- Garaje: abrir/cerrar portón y encender/apagar LED.
- La interfaz debe contemplar controles manuales y dejar un punto de conexión para la futura función de voz.
- El servidor, la integración con Arduino y el reconocimiento de voz quedan fuera de esta etapa.
- La interfaz prioriza móviles y permite enfocar una habitación a la vez mediante un selector rápido.

## Evidence on Hand

La única información confirmada es el inventario de espacios y dispositivos del brief. No se han proporcionado nombre de marca, identidad gráfica, datos reales de sensores ni hardware conectado.

## Product Principles

- Organizar los controles por habitación.
- Mostrar de forma comprensible el estado actual de cada dispositivo.
- Mantener la etapa de demostración distinguible de una conexión real.

## Brand Commitments

- Para esta interfaz web: azul con acentos amarillos.
