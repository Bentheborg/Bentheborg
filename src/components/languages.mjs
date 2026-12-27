import { text } from '../svg-utils.mjs';
import { stats } from '../data.mjs';
import { statCard, statGrid } from './stat-card.mjs';

export function languageDescription({ period, languages } = stats.wakatime) {
  return `Languages, ${period}. ${languages.map(({ name, percent }) => `${name}: ${percent}%`).join(', ')}.`;
}

export function languages(t, data = stats.wakatime) {
  const { left, right, width, chartTop } = statGrid;
  const gap = 2;
  const total = data.languages.reduce((sum, { percent }) => sum + percent, 0);
  const available = width - gap * (data.languages.length - 1);
  let x = left;
  const segments = data.languages.map(({ percent }, index) => {
    const segment = `<rect x="${x.toFixed(2)}" y="${chartTop}" width="${(available * percent / total).toFixed(2)}" height="8" fill="${t.languageColors[index]}"/>`;
    x += available * percent / total + gap;
    return segment;
  }).join('');
  const rows = data.languages.map(({ name, percent }, index) => {
    const y = 120 + index * 20;
    return `<rect x="${left}" y="${y - 8}" width="8" height="8" rx="2" fill="${t.languageColors[index]}"/>` +
      text(t, left + 17, y, name, 12.5, t.text) +
      text(t, right, y, `${percent}%`, 12.5, t.muted, 'text-anchor="end"');
  }).join('');
  const [top] = data.languages;
  return statCard(t, {
    title: 'Languages', context: data.period, value: top.name, unit: `${top.percent}% of tracked code`,
    description: languageDescription(data),
  }, `<defs><clipPath id="language-bar"><rect x="${left}" y="${chartTop}" width="${width}" height="8" rx="4"/></clipPath></defs><g clip-path="url(#language-bar)">${segments}</g>` + rows);
}
