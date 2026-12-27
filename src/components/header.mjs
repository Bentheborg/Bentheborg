import { svg, text, rule } from '../svg-utils.mjs';
import { ridgeline } from '../ridgeline.mjs';
import { profile } from '../data.mjs';

function waveform(t, [width, height], mobile, still, name) {
  const { layouts, animation, lineWidth } = t.waves;
  const layout = layouts[mobile ? 'mobile' : 'desktop'];
  const [start, faint, strong, full] = layout.fade;
  const ridges = ridgeline(layout, animation, still);
  const clearance = name.replace(/fill="[^"]+"/g, 'fill="black"')
    .replace('<g role="img"', '<g stroke="black" stroke-width="260" stroke-linejoin="round" role="img"');
  return `<defs><linearGradient id="wave-fade" gradientUnits="userSpaceOnUse" x1="0" x2="${width}" y1="0" y2="0">
    <stop offset="${start}" stop-color="white" stop-opacity="0"/><stop offset="${faint}" stop-color="white" stop-opacity=".12"/>
    <stop offset="${strong}" stop-color="white" stop-opacity=".92"/><stop offset="${full}" stop-color="white"/><stop offset=".90" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
    </linearGradient><mask id="wave-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="url(#wave-fade)"/>${clearance}</mask>
    <mask id="wave-lines" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}"><g transform="scale(.1)" fill="black" stroke="white" stroke-width="${lineWidth * 10}" stroke-linejoin="round" stroke-linecap="round">${ridges}</g></mask></defs>
    <g data-component="waveform" mask="url(#wave-mask)"><rect width="${width}" height="${height}" fill="${t.text}" mask="url(#wave-lines)"/></g>`;
}

export function header(t, { mobile = false, still = false } = {}) {
  const dimensions = mobile ? t.dimensions.mobileHeader : t.dimensions.header;
  const name = mobile ?
    text(t, 0, 98, profile.name, t.type.mobileName, t.text, 'font-weight="600" letter-spacing="-2"') :
    text(t, 0, 118, profile.name, t.type.name, t.text, 'font-weight="600" letter-spacing="-4"');
  const subtitle = mobile ?
    text(t, 1, 152, profile.subtitle, t.type.mobileSubtitle, t.muted) :
    text(t, 3, 180, profile.subtitle, t.type.subtitle, t.muted);
  return svg(t, dimensions, `${profile.name} — developer profile`, profile.subtitle,
    waveform(t, dimensions, mobile, still, name) + name + subtitle +
    rule(t, 0, mobile ? 202 : 232, dimensions[0]));
}
