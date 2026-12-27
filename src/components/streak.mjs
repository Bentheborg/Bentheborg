import { stats } from '../data.mjs';
import { statCard, statFooter, statGrid } from './stat-card.mjs';

const days = count => `${count} ${count === 1 ? 'day' : 'days'}`;

export function streak(t, { currentStreak, longestStreak, secondLongestStreak } = stats.streak) {
  const { left, width, chartTop, chartLabel } = statGrid;
  const rows = 6;
  const gap = 3;
  const weeks = Math.ceil(longestStreak / 7);
  const columns = Math.max(11, Math.ceil(weeks / rows));
  const cellWidth = (width - gap * (columns - 1)) / columns;
  const cellHeight = (chartLabel - chartTop - gap * (rows - 1)) / rows;
  const squares = Array.from({ length: weeks }, (_, index) =>
    `<rect data-week="${index + 1}" x="${(left + Math.floor(index / rows) * (cellWidth + gap)).toFixed(2)}" y="${(chartTop + index % rows * (cellHeight + gap)).toFixed(2)}" width="${cellWidth.toFixed(2)}" height="${cellHeight.toFixed(2)}" rx="2.5" fill="${index === weeks - 1 ? t.accent : t.chart}"/>`).join('');
  return statCard(t, {
    title: 'Streak', context: '1 square = 1 week', value: longestStreak, unit: 'day record',
    description: `Longest run of daily GitHub contributions: ${days(longestStreak)}. Second longest: ${days(secondLongestStreak)}. Current: ${days(currentStreak)}.`,
  }, squares + statFooter(t, [
    { x: left, value: days(secondLongestStreak), label: 'Second best' },
    { x: 118, value: days(currentStreak), label: 'Current' },
  ]));
}
