import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { profile, projects, socials, stats, technologies } from './data.mjs';
import { themes } from './theme.mjs';
import { escape } from './svg-utils.mjs';
import { header } from './components/header.mjs';
import { projectCard, mobileProjectCard } from './components/project-card.mjs';
import { techStack } from './components/tech-stack.mjs';
import { overview } from './components/overview.mjs';
import { streak } from './components/streak.mjs';
import { languages, languageDescription } from './components/languages.mjs';
import { youtubeCard, linkedinCard } from './components/social-card.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
async function write(path, content) {
  const target = join(root, path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, content);
}

for (const [appearance, theme] of Object.entries(themes)) {
  const outputs = [
    ['header.svg', header(theme)], ['header-still.svg', header(theme, { still: true })], ['tech-stack.svg', techStack(theme)],
    ...projects.map(project => [`projects/${project.id}.svg`, projectCard(theme, project)]),
    ['activity/overview.svg', overview(theme)], ['activity/streak.svg', streak(theme)],
    ['activity/languages.svg', languages(theme)],
    ['socials/youtube.svg', youtubeCard(theme, socials.youtube, stats.youtube)],
    ['socials/linkedin.svg', linkedinCard(theme)],
  ];
  for (const [path, markup] of outputs) {
    await write(`output/${appearance === 'dark' ? '' : 'light/'}${path}`, markup);
  }
  await write(`output/mobile/${appearance}/header.svg`, header(theme, { mobile: true }));
  await write(`output/mobile/${appearance}/header-still.svg`, header(theme, { mobile: true, still: true }));
  await write(`output/mobile/${appearance}/tech-stack.svg`, techStack(theme, true));
  for (const project of projects) {
    await write(`output/mobile/${appearance}/projects/${project.id}.svg`, mobileProjectCard(theme, project));
  }
}

const { cardWidth, mobileBreakpoint } = themes.dark.layout;

function source(path, appearance, conditions = []) {
  const media = [...conditions, `prefers-color-scheme: ${appearance}`].map(condition => `(${condition})`).join(' and ');
  return `<source media="${media}" srcset="./output/${path}" />`;
}

// GitHub drops every other media condition for people with a fixed theme and shows the first source for it, so desktop comes first.
function picture(path, alt, width, { hasMobile = false, stillPath = null } = {}) {
  const desktop = hasMobile ? [`min-width: ${mobileBreakpoint + 1}px`] : [];
  const phone = [`max-width: ${mobileBreakpoint}px`];
  const variants = (file, conditions) => [
    source(file, 'dark', [...desktop, ...conditions]), source(`light/${file}`, 'light', [...desktop, ...conditions]),
    ...(hasMobile ? [source(`mobile/dark/${file}`, 'dark', [...phone, ...conditions]), source(`mobile/light/${file}`, 'light', [...phone, ...conditions])] : []),
  ];
  const sources = stillPath === null ? variants(path, []) :
    [...variants(path, ['prefers-reduced-motion: no-preference']), ...variants(stillPath, ['prefers-reduced-motion: reduce'])];
  // Whitespace inside linked pictures produces stray underlines on GitHub.
  return `<picture>${sources.join('')}<img src="./output/light/${path}" width="${width}" alt="${escape(alt)}" /></picture>`;
}

function headerPicture(alt) {
  return picture('header.svg', alt, '100%', { hasMobile: true, stillPath: 'header-still.svg' });
}

function linked(url, image) {
  return url === null ? image : `<a href="${escape(url)}">${image}</a>`;
}

const projectImages = projects.map(project => linked(project.url,
  picture(`projects/${project.id}.svg`, `${project.title} — ${project.description}`, cardWidth, { hasMobile: true }))).join('');

const discordCardUrl = 'https://github-readme-stats-bentheborgs-projects.vercel.app/api/discord';
const discordPicture = `<picture><source media="(prefers-color-scheme: dark)" srcset="${discordCardUrl}?theme=dark" /><source media="(prefers-color-scheme: light)" srcset="${discordCardUrl}?theme=light" /><img src="${discordCardUrl}?theme=light" width="${cardWidth}" alt="Discord — @bentheborg" /></picture>`;

const socialImages = linked(socials.discord.url, discordPicture) +
  linked(socials.youtube.url, picture('socials/youtube.svg', `YouTube — @bentheborg, ${stats.youtube.subscribers} subscribers`, cardWidth)) +
  picture('socials/linkedin.svg', 'LinkedIn — soon', cardWidth);

const activityImages = [
  ['overview', `GitHub overview — ${stats.github.contributionsThisYear} contributions in ${stats.github.year}`],
  ['streak', `Contribution streak — current ${stats.streak.currentStreak}, longest ${stats.streak.longestStreak} days`],
  ['languages', languageDescription()],
].map(([name, alt]) => picture(`activity/${name}.svg`, alt, cardWidth)).join('');

const body = `${headerPicture(`${profile.name} — ${profile.subtitle}`)}

## Currently

Computer science student building a voxel engine in C++ and OpenGL, plus FiveM systems and tools.

## Featured Projects

<p align="center">
${projectImages}
</p>

## Tech Stack

${picture('tech-stack.svg', technologies.map(({ name }) => name).join(', '), '846', { hasMobile: true })}

## GitHub Activity

<p align="center">
${activityImages}
</p>

## Socials

<p align="center">
${socialImages}
</p>
`;
const isProfileRepository = process.argv.includes('--profile');
await write(isProfileRepository ? 'README.md' : 'PROFILE.md', body);

const readme = `# GitHub profile SVG lab

Generates the SVG cards and Markdown for my [GitHub profile](${profile.github}). No dependencies, with dark, light and phone versions of the main artwork.

${headerPicture('Animated profile header')}

The header is a baked version of my desktop wallpaper, boolean.waves: the same seeded terrain on a 14-second loop, exported as SVG keyframes. It stays still for visitors who prefer reduced motion.

## Usage

Needs Node.js 22 or newer.

\`\`\`sh
npm run generate
npm test
\`\`\`

Edit content in \`src/data.mjs\` and styling in \`src/theme.mjs\`. Open \`preview.html\` to check the result locally.

## Discord card

The Discord card is drawn on request by \`api/discord.js\` in my github-readme-stats deployment on Vercel, using Lanyard for presence. After changing the card here, copy it across and push that repository:

\`\`\`sh
node scripts/publish-discord.mjs ../github-readme-stats
\`\`\`

## Publishing

\`\`\`sh
node scripts/publish.mjs ../Bentheborg
\`\`\`

This copies the generator, assets, latest stats and refresh workflow into a clone of the profile repository and writes its \`README.md\`. Review and push from there.

## Stats

The \`Refresh stats\` workflow runs every day. It fetches GitHub contributions, my hosted streak service, YouTube channel details and WakaTime languages (the last 30 days, or the longer public range when those hold under an hour of recognised code) into \`data/stats.json\`, then regenerates and commits the cards. It needs a \`WAKATIME_TOKEN\` repository secret: a WakaTime OAuth token with the \`read_stats\` scope. A failed fetch stops the run and leaves the last good cards in place.

## Credits

[Project images](./assets/projects/SOURCES.md) · [Social images](./assets/socials/SOURCES.md) · [Icons](./assets/icons/README.md) · [Fonts](./assets/fonts/SOURCES.md)
`;
if (!isProfileRepository) {
  await write('README.md', readme);
}

// Only the Markdown subset authored above is converted; GitHub remains authoritative.
function markdownToHtml(markdown) {
  return markdown.replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/(?<=^|\n\n)([A-Z][^<\n][^\n]+)(?=\n\n|$)/g, '<p>$1</p>');
}

function preview(markdown) {
  const content = markdownToHtml(markdown);
  const colors = theme => `color-scheme: ${theme === themes.dark ? 'dark' : 'light'}; --page: ${theme.page}; --text: ${theme.text}; --muted: ${theme.muted}; --rule: ${theme.rule}; --link: ${theme.link};`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${profile.name} · profile preview</title>
<style>
:root { ${colors(themes.light)} }
@media(prefers-color-scheme: dark) { :root { ${colors(themes.dark)} } }
* { box-sizing: border-box; }
body { margin: 0; background: var(--page); color: var(--text); font: 16px/1.65 ${themes.dark.font}; }
main { max-width: 894px; margin: 32px auto; padding: 24px; }
h1, h2 { font-weight: 600; line-height: 1.3; }
h2 { font-size: 24px; margin: 32px 0 20px; padding-bottom: 8px; border-bottom: 1px solid var(--rule); }
p { margin: 16px 0; } a { color: var(--link); text-decoration: none; }
img { max-width: 100%; height: auto; vertical-align: top; background: transparent; }
</style></head><body><main>${content}</main></body></html>\n`;
}
if (!isProfileRepository) {
  await write('preview.html', preview(body));
}
console.log('Generated SVGs, PROFILE.md, README.md and preview.html.');
