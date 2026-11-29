/** "https://github.com/owner/repo/tree/main" -> "owner/repo"; null for anything that is not a GitHub repository. */
export function repoPath(url: string) {
  const { hostname, pathname } = new URL(url);
  const [owner, repo] = pathname.split("/").filter(Boolean);
  return hostname === "github.com" && owner && repo ? `${owner}/${repo.replace(/\.git$/, "")}` : null;
}

export type RepoStats = { stars: number; forks: number };

/**
 * Star and fork counts of a public repository, read at build time.
 * Null on any failure so a GitHub outage or rate limit never breaks the build.
 */
// shortcut: unauthenticated API (60 requests per hour per IP), upgrade to a token if builds ever hit the limit.
export async function fetchRepoStats(githubUrl: string, fetchFn: typeof fetch = fetch): Promise<RepoStats | null> {
  const path = repoPath(githubUrl);
  if (!path) return null;
  try {
    const response = await fetchFn(`https://api.github.com/repos/${path}`, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) return null;
    const { stargazers_count: stars, forks_count: forks } = await response.json();
    return typeof stars === "number" && typeof forks === "number" ? { stars, forks } : null;
  } catch {
    return null;
  }
}
