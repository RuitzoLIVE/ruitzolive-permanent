export type SevenTvEmote = {
  name: string;
  url: string;
  animated: boolean;
};

type SevenTvPayload = {
  emotes?: Array<{
    name?: string;
    data?: {
      name?: string;
      host?: {
        url?: string;
        files?: Array<{ name?: string; frame_count?: number }>;
      };
    };
  }>;
};

type SevenTvUserPayload = { emote_set_id?: string; emote_set?: { id?: string; name?: string } };

function normalizeEmotes(payload: SevenTvPayload): SevenTvEmote[] {
  return (payload.emotes ?? []).flatMap(emote => {
    const data = emote.data;
    const name = data?.name ?? emote.name;
    const hostUrl = data?.host?.url;
    if (!name || !hostUrl) return [];
    const files = data.host?.files ?? [];
    const preferred = files.find(file => file.name === "2x.webp") ?? files.find(file => file.name === "1x.webp");
    const fileName = preferred?.name ?? "2x.webp";
    return [{ name, url: `https:${hostUrl}/${fileName}`, animated: (preferred?.frame_count ?? 1) > 1 }];
  });
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`7TV returned ${response.status}`);
  return response.json() as Promise<T>;
}

async function fetchEmoteSet(id: string): Promise<SevenTvEmote[]> {
  return normalizeEmotes(await fetchJson<SevenTvPayload>(`https://api.7tv.app/v3/emote-sets/${encodeURIComponent(id)}`));
}

let cachedGlobal: { expiresAt: number; value: SevenTvEmote[] } | null = null;

export async function getSevenTvEmotes(setIds: string[] = []): Promise<SevenTvEmote[]> {
  try {
    const global = cachedGlobal && cachedGlobal.expiresAt > Date.now() ? cachedGlobal.value : await fetchEmoteSet("global");
    if (!cachedGlobal || cachedGlobal.expiresAt <= Date.now()) cachedGlobal = { expiresAt: Date.now() + 5 * 60 * 1000, value: global };
    const custom = await Promise.all(setIds.slice(0, 5).map(async id => {
      try { return await fetchEmoteSet(id); }
      catch (error) { console.warn(`[7TV] Could not load set ${id}:`, error); return []; }
    }));
    const byName = new Map<string, SevenTvEmote>();
    [...global, ...custom.flat()].forEach(emote => byName.set(emote.name, emote));
    return Array.from(byName.values());
  } catch (error) {
    console.warn("[7TV] Could not load emotes:", error);
    return [];
  }
}

export async function getSevenTvSetForPlatform(platform: "twitch" | "kick", platformAccountId: string) {
  const user = await fetchJson<SevenTvUserPayload>(`https://api.7tv.app/v3/users/${platform}/${encodeURIComponent(platformAccountId)}`);
  const setId = user.emote_set_id ?? user.emote_set?.id;
  if (!setId) return null;
  return { setId, setName: user.emote_set?.name ?? null };
}
