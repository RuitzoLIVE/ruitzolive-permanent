# Verificación de dominio de Discord: alternativa HTTPS

## Hallazgo técnico

Una guía de implementación publicada describe dos métodos de verificación de dominio de Discord: DNS y HTTPS. Para HTTPS, el verificador consulta un recurso servido desde la raíz del dominio en la ruta exacta `/.well-known/discord`; el archivo debe contener el contenido de verificación que entregue Discord.

## Condición de control del dominio

El método HTTPS sigue requiriendo que quien verifica controle el servidor web del dominio exacto que se intenta asociar. Por ello, publicar un archivo en el proyecto no permite verificar `ruitzolive-3udqnblu.manus.space` si el subdominio está administrado por Manus y no ofrece configuración de rutas personalizadas para esa finalidad.

## Fuente consultada

- https://israynotarray.com/en/misc/2024/04/22/github-pages-discord-well-known-domain-verification-fix/

La página no es documentación oficial de Discord; se usa únicamente como evidencia técnica del comportamiento del método HTTPS y deberá contrastarse con la interfaz actual de Discord antes de una implementación.
