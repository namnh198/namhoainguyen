import { expect, test, vi } from "vitest";

import { fetchRepoStats, repoPath } from "@/lib/github";

test.each([
  ["https://github.com/namnh198/lodev", "namnh198/lodev"],
  ["https://github.com/namnh198/lodev/", "namnh198/lodev"],
  ["https://github.com/namnh198/lodev.git", "namnh198/lodev"],
  ["https://github.com/namnh198/lodev/tree/main", "namnh198/lodev"],
  ["https://github.com/namnh198", null],
  ["https://gitlab.com/namnh198/lodev", null],
])("repoPath(%j) is %j", (url, path) => {
  expect(repoPath(url)).toBe(path);
});

const respond = (body: unknown, ok = true) => vi.fn<typeof fetch>(async () => ({ ok, json: async () => body }) as Response);

test("fetchRepoStats reads stars and forks from the GitHub API", async () => {
  const fetchFn = respond({ stargazers_count: 12, forks_count: 3, name: "ignored" });

  expect(await fetchRepoStats("https://github.com/namnh198/lodev", fetchFn)).toEqual({ stars: 12, forks: 3 });
  expect(String(fetchFn.mock.calls[0][0])).toBe("https://api.github.com/repos/namnh198/lodev");
});

test("fetchRepoStats gives null when GitHub answers with an error", async () => {
  expect(await fetchRepoStats("https://github.com/namnh198/lodev", respond({ message: "rate limited" }, false))).toBeNull();
});

test("fetchRepoStats gives null when the request fails or the body is unexpected", async () => {
  const offline = vi.fn(async () => {
    throw new Error("offline");
  });

  expect(await fetchRepoStats("https://github.com/namnh198/lodev", offline)).toBeNull();
  expect(await fetchRepoStats("https://github.com/namnh198/lodev", respond({}))).toBeNull();
});

test("fetchRepoStats does not call GitHub for a URL that is not a repository", async () => {
  const fetchFn = respond({});

  expect(await fetchRepoStats("https://github.com/namnh198", fetchFn)).toBeNull();
  expect(fetchFn).not.toHaveBeenCalled();
});
