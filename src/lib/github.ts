import { cache } from "react";

const API_URL = "https://api.github.com";
const OWNERS = ["realTristan", "simpsonresearch"];

const REPOS_PER_PAGE = 100;
const REFRESH_SECONDS = 3600;
const TIMEOUT_MS = 10_000;
const MAX_TOPICS = 5;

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

export interface Project {
  id: number;
  name: string;
  url: string;
  description: string | null;
  topics: string[];
}

/** Works without a token, but GitHub then allows fewer requests. */
function authHeaders(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;

  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function fetchPage(owner: string, page: number): Promise<Repo[]> {
  const url = `${API_URL}/users/${owner}/repos?per_page=${REPOS_PER_PAGE}&page=${page}`;

  const response = await fetch(url, {
    headers: authHeaders(),
    next: { revalidate: REFRESH_SECONDS },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`GitHub returned ${response.status} for ${owner}`);
  }

  return response.json();
}

async function fetchRepos(owner: string): Promise<Repo[]> {
  const repos: Repo[] = [];
  let page = 1;
  let batch: Repo[];

  do {
    batch = await fetchPage(owner, page);
    repos.push(...batch);
    page++;
  } while (batch.length === REPOS_PER_PAGE);

  return repos;
}

/** Every public repo of both accounts. Refreshed at most once an hour. */
export const getRepos = cache(async (): Promise<Repo[]> => {
  const reposByOwner = await Promise.all(OWNERS.map(fetchRepos));

  return reposByOwner.flat();
});

function isWorthListing({ name, description, fork, archived }: Repo) {
  const isProfilePage = OWNERS.includes(name);

  return Boolean(description) && !fork && !archived && !isProfilePage;
}

/** Most starred first, then most recent. */
function compareRepos(a: Repo, b: Repo) {
  const starDifference = b.stargazers_count - a.stargazers_count;

  return starDifference || b.pushed_at.localeCompare(a.pushed_at);
}

function toProject({ id, name, html_url, description, topics }: Repo): Project {
  return {
    id,
    name,
    url: html_url,
    description,
    topics: topics.slice(0, MAX_TOPICS),
  };
}

export function pickProjects(repos: Repo[]): Project[] {
  return repos.filter(isWorthListing).sort(compareRepos).map(toProject);
}

export function findRepo(repos: Repo[], name: string) {
  const wanted = name.toLowerCase();

  return repos.find((repo) => repo.name.toLowerCase() === wanted);
}
