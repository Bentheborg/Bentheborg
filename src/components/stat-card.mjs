import { cardSvg, text, rule, measureText } from '../svg-utils.mjs';

export const statGrid = { left: 22, right: 254, width: 232, chartTop: 86, chartBottom: 146, chartLabel: 162, footerValue: 204, footerLabel: 220 };

export function statCard(t, { title, context, value, unit, description }, content) {
  const { left, right } = statGrid;
  const weight = 'font-weight="600"';
  const heroStyle = `${weight} letter-spacing="-1"`;
  const { heroSize, unitSize } = t.statCard;
  const unitX = left + measureText(value, heroSize, t, heroStyle) + 7;
  return cardSvg(t, t.dimensions.activity, title, description,
    text(t, left, 36, title, 14, t.text, weight) +
    text(t, right, 36, context, 11.5, t.muted, 'text-anchor="end"') +
    text(t, left, 69, value, heroSize, t.text, heroStyle) +
    text(t, unitX, 69, unit, unitSize, t.muted) + content);
}

export function statFooter(t, items) {
  const { left, right, footerValue, footerLabel } = statGrid;
  return rule(t, left, 180, right) + items.map(({ x, value, label }) =>
    text(t, x, footerValue, value, 13.5, t.text) + text(t, x, footerLabel, label, 11, t.muted)).join('');
}
