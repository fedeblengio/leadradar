import type { RawLead } from "./reddit";

export async function searchGoogleForums(keyword: string): Promise<RawLead[]> {
  try {
    const query = encodeURIComponent(`${keyword} (site:reddit.com OR site:quora.com OR inurl:forum)`);
    const url = `https://www.google.com/search?q=${query}&tbs=qdr:d&num=10`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });
    if (!res.ok) return [];
    const html = await res.text();

    const results: RawLead[] = [];
    // Extract search result links and snippets
    const linkRegex = /href="\/url\?q=(https?:\/\/[^&"]+)/g;
    const snippetRegex = /<span class="[^"]*">([^<]{30,300})<\/span>/g;

    const links: string[] = [];
    let match;
    while ((match = linkRegex.exec(html)) !== null) {
      const decoded = decodeURIComponent(match[1]);
      if (!decoded.includes("google.com") && !decoded.includes("gstatic.com")) {
        links.push(decoded);
      }
    }

    const snippets: string[] = [];
    while ((match = snippetRegex.exec(html)) !== null) {
      snippets.push(match[1].replace(/<[^>]+>/g, ""));
    }

    for (let i = 0; i < Math.min(links.length, snippets.length, 10); i++) {
      results.push({
        externalId: `google-${Buffer.from(links[i]).toString("base64").slice(0, 50)}`,
        title: snippets[i].slice(0, 100),
        body: snippets[i],
        url: links[i],
        platform: "google",
        author: null,
      });
    }

    return results;
  } catch (e) {
    console.error("Google search error:", e);
    return [];
  }
}
