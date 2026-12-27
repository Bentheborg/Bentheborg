import { svg, text, icon, measureText } from '../svg-utils.mjs';
import { technologies } from '../data.mjs';

export function techStack(t, mobile = false) {
  const names = technologies.map(({ name }) => name).join(', ');
  return mobile ? svg(t, t.dimensions.mobileStack, 'Technology stack', names, stacked(t)) :
    svg(t, t.dimensions.stack, 'Technology stack', names, inline(t));
}

function inline(t) {
  const { iconSize, iconGap, fontSize } = t.stack;
  const widths = technologies.map(({ name }) => iconSize + iconGap + measureText(name, fontSize, t));
  const [width, height] = t.dimensions.stack;
  const gap = (width - widths.reduce((sum, value) => sum + value, 0)) / (technologies.length - 1);
  let x = 0;
  return technologies.map(({ name, icon: mark }, index) => {
    const item = icon(t, mark, x, (height - iconSize) / 2, iconSize, 'muted', `stack-${mark}`) +
      text(t, x + iconSize + iconGap, height / 2, name, fontSize, t.muted, 'dominant-baseline="central"');
    x += widths[index] + gap;
    return item;
  }).join('');
}

function stacked(t) {
  const { iconSize } = t.stack;
  return technologies.map(({ name, icon: mark }, index) => {
    const x = 45 + index % 4 * 90;
    const y = Math.floor(index / 4) * 62;
    return icon(t, mark, x - iconSize / 2, y + 6, iconSize, 'muted', `stack-${mark}`) +
      text(t, x, y + 45, name, 12.5, t.muted, 'text-anchor="middle"');
  }).join('');
}
