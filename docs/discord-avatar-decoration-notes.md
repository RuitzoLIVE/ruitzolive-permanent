# Avatar y decoración de Discord

## Fuente oficial consultada

- [Discord Developer Docs — User Resource](https://docs.discord.com/developers/resources/user)

## Hallazgos verificables

La referencia oficial de Discord declara que el objeto de usuario disponible con el scope OAuth2 `identify` puede incluir `avatar` y `avatar_decoration_data`. Este último es un objeto opcional cuya muestra oficial contiene `sku_id` y `asset`.

La documentación oficial también expone que los datos descritos pertenecen al objeto de usuario, por lo que la aplicación debe tratarlos como opcionales. La ausencia de `avatar_decoration_data` exige conservar el avatar estándar sin crear una decoración sustituta.

## Criterio de implementación

La aplicación debe conservar el avatar original como fuente principal y representar una decoración únicamente cuando la identidad Discord vinculada entregue datos verificables. La referencia oficial de Image Formatting define la ruta de la decoración como `avatar-decoration-presets/avatar_decoration_data_asset.png`; por ello, la aplicación puede usar `https://cdn.discordapp.com/avatar-decoration-presets/{asset}.png?size=256&passthrough=true` después de validar que `asset` solo contiene caracteres seguros para un segmento de ruta. No se requiere ni se incorpora el identificador del usuario en esa ruta.

Se conservará únicamente la URL pública derivada y se eliminará cuando una nueva autorización no incluya `avatar_decoration_data`. Nunca se persistirán el token OAuth, el secreto de cliente ni el correo como parte de la decoración.
