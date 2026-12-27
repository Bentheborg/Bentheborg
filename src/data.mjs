import { readFileSync } from 'node:fs';

export const stats = JSON.parse(readFileSync(new URL('../data/stats.json', import.meta.url), 'utf8'));

export const profile = {
  name: 'Bentheborg',
  subtitle: 'C++ · Game Systems · Lua',
  github: 'https://github.com/Bentheborg',
};

export const projects = [
  {
    id: 'voxel-engine', title: 'Voxel Engine', image: 'voxel-engine.jpg', imageKind: 'project capture',
    description: 'C++ / OpenGL voxel engine. Meshing, simulation and rendering optimisation.',
    tags: ['C++', 'OpenGL'], status: 'development', visibility: 'private',
    url: null,
  },
  {
    id: 'pac-man', title: 'Pac-Man', image: 'pac-man.jpg', imageKind: 'project capture',
    description: 'Unity / C# recreation. Ghost AI and procedural level generation.',
    tags: ['C#', 'Unity'], status: 'open', visibility: 'public',
    url: 'https://github.com/Bentheborg/AQA-A-Level-NEA-Pac-Man',
  },
  {
    id: 'react-boilerplate', title: 'React Boilerplate', image: 'react-boilerplate.jpg', imageKind: 'project capture',
    description: 'Reusable FiveM React NUI. Multiple entry points. A practical starting point.',
    tags: ['React', 'TypeScript'], status: 'open', visibility: 'public',
    url: 'https://github.com/Bentheborg/fivem-react-boilerplate',
  },
  {
    id: 'ls-customs', title: 'LS Customs', image: 'ls-customs.jpg', imageKind: 'project capture',
    description: 'Advanced FiveM vehicle customisation with multi-framework support.',
    tags: ['Lua', 'FiveM'], status: 'commercial', visibility: 'private',
    url: 'https://nodemods.tebex.io/package/7638655',
  },
  {
    id: 'event-guard', title: 'Event Guard', image: 'event-guard.jpg', imageKind: 'project capture',
    description: 'FiveM event protection. Validation, security and event monitoring.',
    tags: ['Lua', 'Security'], status: 'commercial', visibility: 'private',
    url: 'https://nodemods.tebex.io/package/6983844',
  },
  {
    id: 'github-discord-bot', title: 'GitHub Discord Bot', image: 'github-discord-bot.jpg', imageKind: 'project capture',
    description: 'GitHub webhooks, delivered to Discord as structured TypeScript-powered embeds.',
    tags: ['TypeScript', 'Discord'], status: 'open', visibility: 'public',
    url: 'https://github.com/NodeMods/github-discord-commit-bot',
  },
];

export const projectStatuses = {
  development: { label: 'In Development', icon: 'development' },
  open: { label: 'Open Source', icon: 'github' },
  commercial: { label: 'Commercial · Closed Source', icon: 'lock' },
};

export { socials } from './social-links.mjs';

export const technologies = [
  { name: 'C++', icon: 'cplusplus' },
  { name: 'OpenGL', icon: 'opengl' },
  { name: 'Lua', icon: 'lua' },
  { name: 'TypeScript', icon: 'typescript' },
  { name: 'Linux', icon: 'linux' },
  { name: 'Git', icon: 'git' },
  { name: 'Neovim', icon: 'neovim' },
  { name: 'Docker', icon: 'docker' },
];
