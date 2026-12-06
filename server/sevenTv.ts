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
      flags?: number;
      host?: {
        url?: string;
        files?: Array<{ name?: string; static_name?: string; frame_count?: number }>;
      };
    };
  }>;
};

let cachedEmotes: { expiresAt: number; value: SevenTvEmote[] } | null = null;

export async function getSevenTvGlobalEmotes(): Promise<SevenTvEmote[]> {
  if (cachedEmotes && cachedEmotes.expiresAt > Date.now()) return cachedEmotes.value;

  try {
    const response = await fetch("https://api.7tv.app/v3/emote-sets/global", {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`7TV returned ${response.status}`);
    const payload = (await response.json()) as SevenTvPayload;
    const value = (payload.emotes ?? []).flatMap(emote => {
      const data = emote.data;
      const name = data?.name ?? emote.name;
      const hostUrl = data?.host?.url;
      if (!name || !hostUrl) return [];
      const files = data.host?.files ?? [];
      const preferred = files.find(file => file.name === "2x.webp") ?? files.find(file => file.name === "1x.webp");
      const fileName = preferred?.name ?? "2x.webp";
      return [{ name, url: `https:${hostUrl}/${fileName}`, animated: (preferred?.frame_count ?? 1) > 1 }];
    });
    cachedEmotes = { expiresAt: Date.now() + 5 * 60 * 1000, value };
    return value;
  } catch (error) {
    console.warn("[7TV] Could not load global emotes:", error);
    return [];
  }
}
