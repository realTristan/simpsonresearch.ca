import { cache } from "react";

const OWNERS = ["realTristan", "simpsonresearch"];
const PER_PAGE = 100;

export interface Repo {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  topics: string[];
  fork: boolean;
  archived: boolean;
  stargazers_count: number;
  pushed_at: string;
}

async function fetchRepos(owner: string): Promise<Repo[]> {
  const repos: Repo[] = [];

  for (let page = 1; ; page++) {
    const response = await fetch(
      `https://api.github.com/users/${owner}/repos?per_page=${PER_PAGE}&page=${page}`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(10_000) },
    );
    if (!response.ok) {
      throw new Error(`GitHub returned ${response.status} for ${owner}`);
    }

    const batch: Repo[] = await response.json();
    repos.push(...batch);
    if (batch.length < PER_PAGE) return repos;
  }
}

/** Every public repo, in the order of OWNERS. Refreshed at most once an hour. */
export const getRepos = cache(async () =>
  (await Promise.all(OWNERS.map(fetchRepos))).flat(),
);

/** The repos worth listing, most starred first, then most recent. */
export function pickProjects(repos: Repo[]) {
  return repos
    .filter(
      ({ name, description, fork, archived }) =>
        description && !fork && !archived && !OWNERS.includes(name),
    )
    .sort(
      (a, b) =>
        b.stargazers_count - a.stargazers_count ||
        b.pushed_at.localeCompare(a.pushed_at),
    )
    .map(({ id, name, html_url, description, topics }) => ({
      id,
      name,
      url: html_url,
      description,
      topics: topics.slice(0, 5),
    }));
}

export type Project = ReturnType<typeof pickProjects>[number];
