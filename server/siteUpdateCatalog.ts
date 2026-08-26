export const SITE_UPDATE_CATEGORIES = ["news", "fix"] as const;

export type SiteUpdateCategory = typeof SITE_UPDATE_CATEGORIES[number];

export type SiteUpdateDefinition = {
  key: string;
  releaseKey: string;
  category: SiteUpdateCategory;
  title: string;
  area: string;
  summary: readonly string[];
};

/**
 * Catálogo editorial cerrado. Solo este contenido revisado puede salir hacia
 * Discord; nunca se derivan resúmenes de errores, commits o entradas de cliente.
 */
export const SITE_UPDATE_CATALOG = {
  discord_embeds_and_categories: {
    key: "discord_embeds_and_categories",
    releaseKey: "2026-08-26-discord-embeds-categories",
    category: "news",
    title: "Avisos Discord estructurados",
    area: "Observabilidad",
    summary: [
      "Las incidencias, novedades y correcciones se presentan en categorías separadas.",
      "Cada aviso utiliza un embed con campos legibles, prioridad visible y menciones desactivadas.",
      "El contenido se limita a datos operativos sanitizados y rutas públicas permitidas.",
    ],
  },
  discord_delivery_automation: {
    key: "discord_delivery_automation",
    releaseKey: "2026-08-26-discord-automation",
    category: "fix",
    title: "Entrega de avisos operativos automatizada",
    area: "Fiabilidad",
    summary: [
      "Las actualizaciones publicadas se registran de forma persistente para evitar avisos duplicados entre reinicios.",
      "Una comprobación programada autentica revisa entregas pendientes sin mantener procesos residentes.",
      "Los fallos del webhook continúan aislados y no interrumpen la respuesta del sitio.",
    ],
  },
} as const satisfies Record<string, SiteUpdateDefinition>;

export type SiteUpdateKey = keyof typeof SITE_UPDATE_CATALOG;

/** Actualizaciones de la versión que se anunciarán una sola vez tras publicar. */
export const ACTIVE_SITE_UPDATE_KEYS: readonly SiteUpdateKey[] = [
  "discord_embeds_and_categories",
  "discord_delivery_automation",
];
