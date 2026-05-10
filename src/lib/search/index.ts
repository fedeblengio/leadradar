import { searchReddit, type RawLead } from "./reddit";
import { searchGoogleForums } from "./google";

export type { RawLead };

export async function searchAll(keyword: string, subreddits: string[] = []): Promise<RawLead[]> {
  const [redditResults, googleResults] = await Promise.all([
    searchReddit(keyword, subreddits),
    searchGoogleForums(keyword),
  ]);
  return [...redditResults, ...googleResults];
}
