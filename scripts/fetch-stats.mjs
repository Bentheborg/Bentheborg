import { socials } from '../src/social-links.mjs';
import { readYoutube } from '../src/live-data.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { setTimeout } from 'node:timers/promises';

const username = 'Bentheborg';
const streakService = 'https://github-readme-streak-stats-bentheborgs-projects.vercel.app';
const minimumRecentSeconds = 3600;
const hiddenLanguages = new Set(['Other', 'INI', 'Markdown', 'Batchfile']);
const { GITHUB_TOKEN, WAKATIME_TOKEN } = process.env;
for (const [name, value] of Object.entries({ GITHUB_TOKEN, WAKATIME_TOKEN })) {
  if (!value) {
    throw new Error(`${name} is required`);
  }
}

async function fetchJson(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) {
    throw new Error(`${new URL(url).host} returned ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
  return response.json();
}

async function queryUser(fields) {
  const { data, errors } = await fetchJson('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${GITHUB_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: `query($login: String!) { user(login: $login) { ${fields} } }`, variables: { login: username } }),
  });
  if (errors) {
    throw new Error(errors.map(error => error.message).join('; '));
  }
  return data.user;
}

function contributions(alias, from, to) {
  return `${alias}: contributionsCollection(from: "${from.toISOString()}", to: "${to.toISOString()}") { contributionCalendar { totalContributions } }`;
}

async function fetchGithub(now) {
  const year = now.getUTCFullYear();
  const profile = await queryUser(`contributionsCollection { contributionYears }
    repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false) { totalCount pageInfo { hasNextPage } nodes { stargazerCount } }`);
  if (profile.repositories.pageInfo.hasNextPage) {
    throw new Error('More than 100 repositories: star count needs pagination');
  }
  const years = profile.contributionsCollection.contributionYears;
  const quarters = [0, 1, 2, 3].map(index => ({
    label: `Q${index + 1}`,
    from: new Date(Date.UTC(year, index * 3, 1)),
    to: new Date(Date.UTC(year, index * 3 + 3, 1) - 1000),
  }));
  const started = quarters.filter(({ from }) => from <= now);
  const totals = await queryUser([
    ...years.map(value => contributions(`y${value}`, new Date(Date.UTC(value, 0, 1)), new Date(Date.UTC(value + 1, 0, 1) - 1000))),
    ...started.map(({ label, from, to }) => contributions(label, from, to)),
  ].join('\n'));
  const total = alias => totals[alias].contributionCalendar.totalContributions;
  const quarterly = quarters.map(({ label, from, to }) => ({
    label, contributions: from <= now ? total(label) : 0, incomplete: from <= now && now <= to,
  }));
  return {
    year,
    totalContributions: years.reduce((sum, value) => sum + total(`y${value}`), 0),
    contributionsThisYear: quarterly.reduce((sum, quarter) => sum + quarter.contributions, 0),
    stars: profile.repositories.nodes.reduce((sum, repository) => sum + repository.stargazerCount, 0),
    repositories: profile.repositories.totalCount,
    quarterly,
  };
}

async function fetchStreak() {
  const data = await fetchJson(`${streakService}/?user=${username}&type=json`);
  return {
    currentStreak: data.currentStreak.length,
    longestStreak: data.longestStreak.length,
    secondLongestStreak: data.secondLongestStreak.length,
  };
}

async function fetchRecentStats() {
  for (let attempt = 0; attempt < 6; attempt++) {
    const { data } = await fetchJson('https://wakatime.com/api/v1/users/current/stats/last_30_days', {
      headers: { authorization: `Bearer ${WAKATIME_TOKEN}` },
    });
    if (data.is_up_to_date) {
      return data;
    }
    await setTimeout(10_000);
  }
  throw new Error('WakaTime was still calculating the last 30 days after a minute');
}

function identifiedLanguages(data) {
  return data.languages.filter(({ name }) => !hiddenLanguages.has(name));
}

async function fetchWakatime() {
  const recent = identifiedLanguages(await fetchRecentStats());
  const recentSeconds = recent.reduce((sum, language) => sum + language.total_seconds, 0);
  if (recentSeconds >= minimumRecentSeconds) {
    return { period: 'Last 30 days', languages: shareOfTime(recent) };
  }
  console.log('Under an hour of recognised code in the last 30 days, using the public WakaTime range');
  const { data } = await fetchJson(`https://wakatime.com/api/v1/users/${username}/stats?is_including_today=true`);
  const range = data.human_readable_range;
  return { period: range[0].toUpperCase() + range.slice(1), languages: shareOfTime(identifiedLanguages(data)) };
}

function shareOfTime(identified) {
  const total = identified.reduce((sum, { percent }) => sum + percent, 0);
  const languages = identified
    .map(({ name, percent }) => ({ name, percent: Math.round(percent / total * 100) }))
    .filter(({ percent }) => percent >= 1)
    .slice(0, 6);
  if (languages.length === 0) {
    throw new Error('WakaTime returned no languages');
  }
  return languages;
}

const [github, streak, wakatime, youtube] = await Promise.all([
  fetchGithub(new Date()), fetchStreak(), fetchWakatime(), readYoutube(socials.youtube),
]);
await mkdir(new URL('../data/', import.meta.url), { recursive: true });
await writeFile(new URL('../data/stats.json', import.meta.url), JSON.stringify({ github, streak, wakatime, youtube }, null, 2) + '\n');
console.log('Fetched GitHub, streak, WakaTime and YouTube stats.');
