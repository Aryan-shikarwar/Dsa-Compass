/**
 * Optional server-side helper to fetch official Codeforces problem metadata
 * with Next.js data caching (24h TTL). Never fabricates ratings when unavailable.
 */

export interface OfficialCodeforcesProblemMeta {
  contestId: number;
  index: string;
  name: string;
  rating: number | null;
  tags: string[];
  url: string;
}

const CF_PROBLEMSET_ENDPOINT = "https://codeforces.com/api/problemset.problems";

export async function fetchOfficialCodeforcesProblemMap(): Promise<
  Map<string, OfficialCodeforcesProblemMeta> | null
> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(CF_PROBLEMSET_ENDPOINT, {
      signal: controller.signal,
      next: { revalidate: 86_400 },
    });
    clearTimeout(timer);

    if (!res.ok) return null;
    const payload = (await res.json()) as {
      status?: string;
      result?: {
        problems?: Array<{
          contestId?: number;
          index?: string;
          name?: string;
          rating?: number;
          tags?: string[];
        }>;
      };
    };

    if (payload.status !== "OK" || !Array.isArray(payload.result?.problems)) {
      return null;
    }

    const map = new Map<string, OfficialCodeforcesProblemMeta>();
    for (const p of payload.result.problems) {
      if (typeof p.contestId !== "number" || typeof p.index !== "string" || !p.name) {
        continue;
      }
      const code = `${p.contestId}${p.index}`;
      map.set(code, {
        contestId: p.contestId,
        index: p.index,
        name: p.name,
        rating: typeof p.rating === "number" ? p.rating : null,
        tags: Array.isArray(p.tags) ? p.tags : [],
        url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`,
      });
    }
    return map;
  } catch {
    return null;
  }
}
