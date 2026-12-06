export const DISQUS_EMBED_SCRIPT_ID = "disqus-embed-script";
export const DISQUS_SHORTNAME = import.meta.env.VITE_DISQUS_SHORTNAME?.trim() ?? "";

export type DisqusPageConfig = {
  identifier: string;
  title: string;
  url: string;
};

export function createDisqusConfig(config: DisqusPageConfig) {
  return function (this: { page?: DisqusPageConfig; forum?: string }) {
    this.page = config;
    this.forum = DISQUS_SHORTNAME;
  };
}
