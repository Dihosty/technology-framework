import { fetchWithRetry } from '#utils/httpFetch';

const githubApi = 'https://api.github.com';
const maxContributors = 20;

function parseOwnerRepo(ownerRepo) {
  const text = String(ownerRepo || '').trim();
  if (!text.includes('/')) {
    throw new Error('repo must be in owner/repo format');
  }
  return text;
}

function githubHeaders(config = {}) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'students-api',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  if (config.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${config.GITHUB_TOKEN}`;
  }

  return headers;
}

async function fetchJson(
  url,
  config = {},
  extraHeaders = {},
  requestOptions = {},
) {
  const response = await fetchWithRetry(url, {
    headers: {
      ...githubHeaders(config),
      ...extraHeaders,
    },
    ...requestOptions,
  });

  return response.json();
}

async function getRepo(ownerRepo, config = {}) {
  return fetchJson(`${githubApi}/repos/${ownerRepo}`, config);
}

async function getAllPages(url, config = {}, maxPages = 10) {
  const items = [];

  for (let page = 1; page <= maxPages; page += 1) {
    const pageItems = await fetchJson(
      `${url}${url.includes('?') ? '&' : '?'}per_page=100&page=${page}`,
      config,
    );
    if (!Array.isArray(pageItems) || pageItems.length === 0) {
      break;
    }

    items.push(...pageItems);

    if (pageItems.length < 100) {
      break;
    }
  }

  return items;
}

async function getContributors(ownerRepo, config = {}) {
  const contributors = await getAllPages(
    `${githubApi}/repos/${ownerRepo}/contributors`,
    config,
  );
  return contributors
    .map((item) => item.login)
    .filter(Boolean)
    .slice(0, maxContributors);
}

async function getContributorReposByCommitSearch(login, config = {}) {
  const query = encodeURIComponent(`author:${login}`);
  let data;

  try {
    data = await fetchJson(
      `${githubApi}/search/commits?q=${query}&sort=author-date&order=desc&per_page=100&page=1`,
      config,
      {
        Accept: 'application/vnd.github.cloak-preview+json',
      },
      {
        retries: 4,
        timeoutMs: 10000,
      },
    );
  } catch {
    return fetchJson(
      `${githubApi}/users/${login}/repos?per_page=100&sort=pushed&page=1`,
      config,
      {},
      {
        retries: 3,
        timeoutMs: 8000,
      },
    );
  }

  const uniqueRepos = new Map();

  for (const item of data.items || []) {
    const repo = item?.repository;
    if (!repo?.full_name || uniqueRepos.has(repo.full_name)) {
      continue;
    }

    uniqueRepos.set(repo.full_name, {
      full_name: repo.full_name,
      html_url: repo.html_url,
    });
  }

  return [...uniqueRepos.values()];
}

function buildTopSharedRepos(repoLists, targetFullName) {
  const map = new Map();

  for (const repos of repoLists) {
    for (const repo of repos) {
      if (!repo?.full_name || repo.full_name === targetFullName) {
        continue;
      }

      const existing = map.get(repo.full_name);
      if (!existing) {
        map.set(repo.full_name, {
          fullName: repo.full_name,
          htmlUrl: repo.html_url,
          sharedContributors: 1,
        });
      } else {
        existing.sharedContributors += 1;
      }
    }
  }

  return [...map.values()]
    .sort((a, b) => {
      if (b.sharedContributors !== a.sharedContributors) {
        return b.sharedContributors - a.sharedContributors;
      }
      return a.fullName.localeCompare(b.fullName);
    })
    .slice(0, 5);
}

async function mapWithConcurrency(items, mapper, concurrency = 6) {
  const results = [];
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await mapper(items[current]);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, items.length || 1) },
    () => worker(),
  );
  await Promise.all(workers);
  return results;
}

async function getSharedReposV1(ownerRepo, config = {}) {
  const sourceRepo = parseOwnerRepo(ownerRepo);
  const repo = await getRepo(sourceRepo, config);
  const contributorLogins = await getContributors(sourceRepo, config);

  const repoLists = [];
  for (const login of contributorLogins) {
    try {
      repoLists.push(await getContributorReposByCommitSearch(login, config));
    } catch {
      repoLists.push([]);
    }
  }

  return buildTopSharedRepos(repoLists, repo.full_name);
}

async function getSharedReposV2(ownerRepo, config = {}) {
  const sourceRepo = parseOwnerRepo(ownerRepo);
  const repo = await getRepo(sourceRepo, config);
  const contributorLogins = await getContributors(sourceRepo, config);

  const repoLists = await mapWithConcurrency(
    contributorLogins,
    async (login) => {
      try {
        return await getContributorReposByCommitSearch(login, config);
      } catch {
        return [];
      }
    },
    3,
  );

  return buildTopSharedRepos(repoLists, repo.full_name);
}

export { getSharedReposV1, getSharedReposV2 };
