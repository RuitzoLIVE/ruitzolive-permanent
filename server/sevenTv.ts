export type EmoteProvider = "7tv" | "bttv" | "ffz";
export type SevenTvEmote = { name: string; url: string; animated: boolean; provider: EmoteProvider };
type SevenTvPayload = { emotes?: Array<{ name?: string; data?: { name?: string; host?: { url?: string; files?: Array<{ name?: string; frame_count?: number }> } } }> };
type SevenTvUserPayload = { emote_set_id?: string; emote_set?: { id?: string; name?: string } };
type BttvEmote = { id?: string; code?: string; animated?: boolean };
type FfzEmote = { name?: string; hidden?: boolean; urls?: Record<string, string>; animated?: Record<string, string> | null };
type FfzSet = { emoticons?: FfzEmote[] };
type FfzGlobalPayload = { default_sets?: number[]; sets?: Record<string, FfzSet> };
type FfzRoomPayload = { room?: { set?: number }; sets?: Record<string, FfzSet> };

function normalizeEmotes(payload: SevenTvPayload): SevenTvEmote[] {
  return (payload.emotes ?? []).flatMap(emote => {
    const data = emote.data;
    const name = data?.name ?? emote.name;
    const hostUrl = data?.host?.url;
    if (!name || !hostUrl) return [];
    const files = data.host?.files ?? [];
    const preferred = files.find(file => file.name === "2x.webp") ?? files.find(file => file.name === "1x.webp");
    const fileName = preferred?.name ?? "2x.webp";
    return [{ name, url: `https:${hostUrl}/${fileName}`, animated: (preferred?.frame_count ?? 1) > 1, provider: "7tv" as const }];
  });
}
function normalizeBttv(emotes: BttvEmote[]): SevenTvEmote[] {
  return emotes.flatMap(emote => !emote.id || !emote.code ? [] : [{ name: emote.code, url: `https://cdn.betterttv.net/emote/${encodeURIComponent(emote.id)}/2x.webp`, animated: Boolean(emote.animated), provider: "bttv" as const }]);
}
function normalizeFfz(payload: FfzGlobalPayload): SevenTvEmote[] {
  const ids = new Set((payload.default_sets ?? []).map(String));
  return Object.entries(payload.sets ?? {}).filter(([id]) => ids.has(id)).flatMap(([, set]) => (set.emoticons ?? []).flatMap(emote => {
    const name = emote.name;
    if (!name || emote.hidden) return [];
    const animatedUrl = emote.animated?.["2"] ?? emote.animated?.["1"];
    const url = animatedUrl ?? emote.urls?.["2"] ?? emote.urls?.["1"];
    if (!url) return [];
    return [{ name, url: url.startsWith("//") ? `https:${url}` : url, animated: Boolean(animatedUrl), provider: "ffz" as const }];
  }));
}
function normalizeFfzRoom(payload: FfzRoomPayload): SevenTvEmote[] {
  const setId = payload.room?.set;
  const set = setId ? payload.sets?.[String(setId)] : undefined;
  return setId && set ? normalizeFfz({ default_sets: [setId], sets: { [String(setId)]: set } }) : [];
}
async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Emote provider returned ${response.status}`);
  return response.json() as Promise<T>;
}
async function fetchEmoteSet(id: string): Promise<SevenTvEmote[]> { return normalizeEmotes(await fetchJson<SevenTvPayload>(`https://api.7tv.app/v3/emote-sets/${encodeURIComponent(id)}`)); }
let cachedGlobal: { expiresAt: number; value: SevenTvEmote[] } | null = null;
export async function getSevenTvEmotes(options: { setIds?: string[]; bttvChannelId?: string; ffzChannel?: string } = {}): Promise<SevenTvEmote[]> {
  const setIds = options.setIds ?? [];
  try {
    if (!cachedGlobal || cachedGlobal.expiresAt <= Date.now()) {
      const [sevenTv, bttv, ffz] = await Promise.allSettled([
        fetchEmoteSet("global"),
        fetchJson<BttvEmote[]>("https://api.betterttv.net/3/cached/emotes/global").then(normalizeBttv),
        fetchJson<FfzGlobalPayload>("https://api.frankerfacez.com/v1/set/global").then(normalizeFfz),
      ]);
      cachedGlobal = { expiresAt: Date.now() + 5 * 60 * 1000, value: [sevenTv, bttv, ffz].flatMap(result => result.status === "fulfilled" ? result.value : []) };
    }
    const custom = await Promise.all(setIds.slice(0, 5).map(async id => { try { return await fetchEmoteSet(id); } catch (error) { console.warn(`[7TV] Could not load set ${id}:`, error); return []; } }));
    const channel = await Promise.all([
      options.bttvChannelId ? fetchJson<{ channelEmotes?: BttvEmote[]; sharedEmotes?: BttvEmote[] }>(`https://api.betterttv.net/3/cached/users/twitch/${encodeURIComponent(options.bttvChannelId)}`).then(user => normalizeBttv([...(user.channelEmotes ?? []), ...(user.sharedEmotes ?? [])])).catch(error => { console.warn("[BTTV] Could not load channel emotes:", error); return []; }) : Promise.resolve([]),
      options.ffzChannel ? fetchJson<FfzRoomPayload>(`https://api.frankerfacez.com/v1/room/${encodeURIComponent(options.ffzChannel)}`).then(normalizeFfzRoom).catch(error => { console.warn("[FFZ] Could not load channel emotes:", error); return []; }) : Promise.resolve([]),
    ]);
    const byName = new Map<string, SevenTvEmote>();
    [...cachedGlobal.value, ...custom.flat(), ...channel.flat()].forEach(emote => { if (!byName.has(emote.name)) byName.set(emote.name, emote); });
    return Array.from(byName.values());
  } catch (error) { console.warn("[Emotes] Could not load emotes:", error); return []; }
}
export async function getSevenTvSetForPlatform(platform: "twitch" | "kick", platformAccountId: string) {
  const user = await fetchJson<SevenTvUserPayload>(`https://api.7tv.app/v3/users/${platform}/${encodeURIComponent(platformAccountId)}`);
  const setId = user.emote_set_id ?? user.emote_set?.id;
  if (!setId) return null;
  return { setId, setName: user.emote_set?.name ?? null };
}
