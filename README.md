# AFCORE Comercios

Addon de comerciantes y economía para Minecraft Bedrock. Proyecto independiente: aquí solo se desarrolla el sistema de comercio.

## Incluye
- Huevo AFCORE para crear comerciantes.
- Varita de oro administrativa: editar y eliminar comerciantes.
- Seis profesiones: granjero, minero, pescador, rey, herrero y mago.
- Nombre y diálogo personalizados.
- Catálogos independientes de compra y venta.
- Monedas físicas AFCORE como divisa.
- Los NPC no se pueden dañar ni eliminar por jugadores.

## Administrador
El usuario administrador inicial está configurado como `Acostaaa092535` en `BP/scripts/main.js`. Cambia esa constante si el administrador del mundo es otro.

## Requisitos
Minecraft Bedrock 1.21.80+ con Beta APIs/Script APIs habilitadas si tu plataforma lo requiere. Diseñado para probarse en Bedrock 26.70. La compatibilidad final debe validarse en el mundo/servidor de destino.

## Instalación
1. Descarga el artefacto `.mcaddon` desde GitHub Actions.
2. Ábrelo con Minecraft para importarlo.
3. Activa el pack de comportamiento y el pack de recursos en el mundo.
4. Activa los experimentos/API que solicite el juego.
5. Con permisos de operador, consigue el huevo y la varita con:
   - `/give Acostaaa092535 afcore:merchant_egg 1`
   - `/give Acostaaa092535 afcore:golden_wand 1`
   - `/give Acostaaa092535 afcore:coin 32`

## Uso
- Usa el huevo para colocar un comerciante.
- El administrador sostiene la varita dorada y toca al comerciante para abrir el editor.
- Los demás jugadores tocan al comerciante para leer el diálogo y comprar/vender.
- El precio se configura en monedas y los controles avanzan en pasos pequeños.

## Seguridad
La interfaz de edición comprueba el nombre del administrador en el servidor. No hay recetas para la varita. El bloqueo de daño se aplica a los comerciantes creados por este addon. Los permisos OP del servidor siguen siendo una autoridad externa.
