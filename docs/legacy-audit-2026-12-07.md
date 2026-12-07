# Auditoría y limpieza de contenido legacy — 2026-12-07

## Alcance aplicado

Esta fase retiró las alternativas de comentarios externas que ya no están conectadas a ninguna página activa:

- `client/src/components/DisqusComments.tsx`
- `client/src/components/Remark42Comments.tsx`
- `shared/disqus.ts`
- `server/disqus.test.ts`
- Estilos `.disqus-*` y `.remark42-*` de `client/src/index.css`
- Permisos CSP de Disqus y Remark42 en `server/_core/index.ts`

El sistema activo de comentarios es el propio de RuitzoLIVE, con comentarios, respuestas, reacciones, emotes y multimedia en `/comunidad`.

## Contenido conservado deliberadamente

No se eliminaron los siguientes elementos porque tienen valor operativo o de compatibilidad:

- Migraciones y snapshots de `drizzle/`.
- Feed Atom de Blogger en `/feeds/posts/default` y `/atom.xml`.
- Migración tolerante de sesiones heredadas.
- `discord-bot/`, que es un subsistema separado y opcional.
- Componentes del template sin referencias actuales, que requieren una segunda revisión independiente.
- Informes históricos de auditoría y checkpoints.
- `template.json`, porque puede ser metadata utilizada por herramientas del entorno.

`server/index.ts` ya había sido retirado en un checkpoint anterior después de comprobar que el runtime usa `server/_core/index.ts`; la única referencia restante pertenece al contenido histórico de `template.json`.

## Documentación actualizada

- `README.md` ahora usa la terminología `/blog` y describe el sistema de comentarios propio.
- `docs/notifications-scope.md` ahora refleja el centro autenticado de `/notificaciones` y distingue el aviso editorial público del historial anterior.

## Próxima fase pendiente de aprobación

La siguiente limpieza, separada de esta fase, puede revisar los componentes genéricos no importados del template (`AIChatBox`, `DashboardLayout`, `Map` y `ManusDialog`) y los documentos históricos duplicados. No deben eliminarse migraciones ni compatibilidades Atom como parte de esa revisión.
