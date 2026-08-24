# Auditoría de apariencia global

## Rutas auditadas

Se revisaron las rutas públicas `/`, `/ruitzolistening`, `/media`, `/estado`, `/redes`, `/terminos-de-servicio`, `/politica-de-privacidad` y `/login`, junto con la hoja de estilos global y el proveedor de apariencia. `/cuenta` se incluye en la corrección mediante sus selectores compartidos de acceso y perfil.

## Hallazgos

La preferencia ya se conserva en el navegador y cambia los cuatro tokens principales (`--ink`, `--ink-soft`, `--paper`, `--lime`). Sin embargo, las superficies derivadas, los velos y diversos bloques editoriales aún contienen valores fijos, por lo que una paleta HEX no se propaga por completo.

| Área | Estado | Corrección prevista |
| --- | --- | --- |
| Cabecera, hero, menú móvil y aviso de contenido | Parcial | Reemplazar negros, blancos y acentos RGBA fijos por derivados de los tokens. |
| Listening, Last.fm, estadística y multimedia | Parcial | Convertir las capas oscuras, bordes y fondos de paneles en superficies semánticas. |
| Redes, directorio y contadores | Parcial | Vincular envolturas y textos a la paleta; conservar solamente los colores oficiales de plataformas y el interior de iframes externos. |
| Estado y mapa de páginas | Parcial | Sustituir grises, papeles y capas de informe por tokens derivados; preservar éxito, advertencia y error como señales semánticas. |
| Login y cuenta | Parcial | Aplicar superficies y velos derivados, manteniendo los rojos de la zona de peligro y Discord como excepciones de marca/riesgo. |
| Footer retro y carteles de construcción | Parcial | Mantener el carácter retro y de obra, pero derivar su contraste y sus superficies del tema activo. |
| Panel de apariencia | Inconsistente | Eliminar el bloque de estilos obsoleto y alinear el contenedor real `masthead__appearance-entry` con las clases actuales. |

## Límites deliberados

No se alterarán los documentos de terceros embebidos ni sus métricas. Los colores oficiales de Spotify, Discord y de los indicadores de estado seguirán distinguiendo marca, riesgo y disponibilidad; sus superficies circundantes sí responderán a la paleta configurada.
