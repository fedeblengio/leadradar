export type RawLead = {
  externalId: string;
  title: string;
  body: string;
  url: string;
  platform: string;
  author: string | null;
};

export async function searchReddit(keyword: string, subreddits: string[] = []): Promise<RawLead[]> {
  const queries = subreddits.length > 0
    ? subreddits.map((sub) => `https://www.reddit.com/r/${sub}/search.json?q=${encodeURIComponent(keyword)}&sort=new&t=day&limit=25`)
    : [`https://www.reddit.com/search.json?q=${encodeURIComponent(keyword)}&sort=new&t=day&limit=25`];

  const results: RawLead[] = [];

  for (const url of queries) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "LeadRadar/1.0" } });
      if (!res.ok) continue;
      const data = await res.json();
      for (const post of data.data?.children || []) {
        const d = post.data;
        if (!d.selftext && !d.title) continue;
        results.push({
          externalId: `reddit-${d.id}`,
          title: d.title,
          body: d.selftext || d.title,
          url: `https://reddit.com${d.permalink}`,
          platform: "reddit",
          author: d.author,
        });
      }
    } catch (e) {
      console.error("Reddit search error:", e);
    }
  }

  return results;
}
