import { text } from '../svg-utils.mjs';
import { stats } from '../data.mjs';
import { statCard, statFooter, statGrid } from './stat-card.mjs';

export function overview(t, data = stats.github) {
  const { left, width, chartTop, chartBottom, chartLabel } = statGrid;
  const gap = 8;
  const barWidth = (width - gap * 3) / 4;
  const maximum = Math.max(1, ...data.quarterly.map(({ contributions }) => contributions));
  const bars = data.quarterly.map(({ label, contributions, incomplete }, index) => {
    const x = left + index * (barWidth + gap);
    const height = contributions / maximum * (chartBottom - chartTop);
    return `<rect data-quarter="${label}" x="${x}" y="${chartBottom - height}" width="${barWidth}" height="${height}" rx="${Math.min(3, height / 2)}" fill="${incomplete ? t.accent : t.chart}"/>` +
      text(t, x + barWidth / 2, chartLabel, label, 11, t.muted, 'text-anchor="middle"');
  }).join('');
  const format = value => value.toLocaleString('en-GB');
  return statCard(t, {
    title: 'Contributions', context: data.year, value: format(data.contributionsThisYear), unit: 'this year',
    description: `${format(data.contributionsThisYear)} public GitHub contributions in ${data.year}. ${data.quarterly.map(({ label, contributions }) => `${label}: ${format(contributions)}`).join(', ')}.`,
  }, bars + statFooter(t, [
    { x: left, value: format(data.totalContributions), label: 'Lifetime' },
    { x: 118, value: format(data.repositories), label: 'Repos' },
    { x: 190, value: format(data.stars), label: 'Stars' },
  ]));
}
