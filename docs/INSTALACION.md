# Instalación y uso

## Importar
Descarga `AFCORE-Comercios-2.0.0.mcaddon` desde Actions y ábrelo con Minecraft. Activa los packs de comportamiento y recursos en los ajustes del mundo.

## Objetos
Con trucos y permisos de operador:
```mcfunction
/give Acostaaa092535 afcore:merchant_egg 1
/give Acostaaa092535 afcore:golden_wand 1
/give Acostaaa092535 afcore:coin 32
```

La varita no tiene receta. El script comprueba el gamertag configurado en `ADMIN_NAME`; solo ese jugador abre el editor y elimina comerciantes.

## Configurar NPC
1. El administrador coloca el huevo.
2. Sostiene la varita dorada y toca al comerciante.
3. Edita profesión, nombre y diálogo.
4. En COMPRA, añade objetos que el NPC acepta y cuántas monedas paga.
5. En VENTA, añade objetos que el NPC ofrece y cuántas monedas cobra.

Los precios se seleccionan con pasos de una moneda. Los IDs deben usar el formato `minecraft:item`, por ejemplo `minecraft:bread`, `minecraft:wheat`, `minecraft:iron_ingot`.

## Importante
Esta primera base debe probarse en una copia del mundo antes de usarla en el servidor. Las API de Minecraft y las versiones de Bedrock pueden cambiar; revisa el resultado de GitHub Actions y los errores de contenido de Minecraft.
