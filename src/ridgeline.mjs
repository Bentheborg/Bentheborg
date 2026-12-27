// Port of the silent base loop in boolean.waves shaders/mountains.vert.
const TAU = Math.PI * 2;
const MASSIFS = 13;
const MINORS = 5;

function random(value) {
  const state = (Math.imul(value, 747796405) + 2891336453) >>> 0;
  const word = Math.imul((state >>> ((state >>> 28) + 4)) ^ state, 277803737) >>> 0;
  return (((word >>> 22) ^ word) >>> 0) / 4294967296;
}

function noise(position, seed) {
  const cell = Math.floor(position);
  const offset = position - cell;
  const blend = offset * offset * (3 - 2 * offset);
  const key = (Math.imul(cell + 4096, 2654435761) + seed) >>> 0;
  return (random(key) * (1 - blend) + random((key + 2654435761) >>> 0) * blend) * 2 - 1;
}

function peak(distance, skew, sharpness) {
  const q = distance / (1 + (distance > 0 ? skew : -skew));
  return .65 * Math.exp(-(Math.abs(q) ** sharpness)) + .35 * Math.exp(-.22 * q * q);
}

export function ridgeHeight(s, ridge, phase, options) {
  const { ridges, seed: layout, sharpness, spread, motion, detail, height } = options;
  const depth = ridge / (ridges - 1);
  const angle = phase * TAU;
  const seed = layout * 7919;
  const spreadScale = spread / .2;
  const envelope = Math.exp(-(((s - .5) / spread) ** 4));

  let massifs = 0;
  for (let index = 0; index < MASSIFS; index++) {
    const key = index * 16 + 101 + seed;
    const centre = (index + .5) / MASSIFS + .07 * (random(key) - .5);
    const depthDistance = (depth - centre) / (.025 + .045 * random(key + 1));
    if (Math.abs(depthDistance) > 3) {
      continue;
    }
    const position = .5 + .17 * (random(key + 2) + random(key + 3) + random(key + 4) - 1.5) * spreadScale +
      (random(key + 5) - .5) * .7 * (depth - centre) +
      .004 * Math.sin(angle + TAU * random(key + 6)) * motion +
      .003 * (random(ridge * 13 + key) - .5);
    const width = (.012 + .03 * random(key + 7)) * spreadScale;
    const amplitude = (.35 + random(key + 8) * random(key + 9) * 1.1) *
      (.45 + .75 * Math.exp(-(((centre - .5) / .28) ** 2))) *
      (1 + .12 * motion * Math.sin(angle - TAU * depth + TAU * random(key + 10)));
    massifs += amplitude * Math.exp(-depthDistance * depthDistance) *
      peak((s - position) / width, random(key + 11) - .5, sharpness);
  }

  let minors = 0;
  for (let index = 0; index < MINORS; index++) {
    const key = ridge * 64 + index * 8 + 9001 + seed;
    const position = .5 + .26 * (random(key) + random(key + 1) - 1) * spreadScale +
      .003 * Math.sin(angle * 2 + TAU * random(key + 6)) * motion;
    const width = (.008 + .016 * random(key + 2)) * spreadScale;
    const amplitude = (.04 + .13 * random(key + 3)) *
      (1 + .2 * motion * Math.sin(angle * 2 + TAU * random(key + 4)));
    minors += amplitude * peak((s - position) / width, random(key + 5) - .5, sharpness + .4);
  }

  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const row = ridge * 3;
  const fine = (noise(s * 95, row) * cosine + noise(s * 95, row + 77) * sine) * .0032 +
    (noise(s * 34, row + 11 + seed) * cosine + noise(s * 34, row + 13 + seed) * sine) * .009 * envelope;
  return (massifs + minors) * envelope * height + fine * detail * (.45 + 1.4 * envelope);
}

function compress(height, room) {
  const knee = .55 * room;
  return height > knee ? knee + (room - knee) * Math.tanh((height - knee) / (room - knee)) : height;
}

function frame(layout, phase) {
  const { x, width, top, bottom, columns, firstRidge, visibleRidges, options } = layout;
  const spacing = (bottom - top) / (visibleRidges - 1);
  const screenHeight = spacing * (options.ridges - 1) / .56;
  return Array.from({ length: visibleRidges }, (_, index) => {
    const baseline = top + index * spacing;
    const points = Array.from({ length: columns + 1 }, (_, column) => {
      const u = column / columns;
      const s = u + .45 * Math.sin(TAU * u) / TAU;
      const rise = compress(ridgeHeight(s, firstRidge + index, phase, options) * screenHeight, baseline - 4);
      return [(x + s * width) * 10, (baseline - Math.max(rise, -.8 * spacing)) * 10];
    });
    return smoothPath(points);
  });
}

function smoothPath(points) {
  let [penX, penY] = points[0].map(Math.round);
  let path = `M${penX} ${penY}q`;
  for (let index = 1; index < points.length - 1; index++) {
    const [x, y] = points[index].map(Math.round);
    const [nextX, nextY] = points[index + 1];
    const endX = Math.round((x + nextX) / 2);
    const endY = Math.round((y + nextY) / 2);
    path += [x - penX, y - penY, endX - penX, endY - penY]
      .map((value, position) => `${value < 0 || (index === 1 && position === 0) ? '' : ' '}${value}`).join('');
    [penX, penY] = [endX, endY];
  }
  return path;
}

export function ridgeline(layout, animation, still) {
  if (still) {
    return frame(layout, 0).map(path => `<path d="${path}"/>`).join('');
  }
  const frames = Array.from({ length: animation.frames }, (_, index) => frame(layout, index / animation.frames));
  return frames[0].map((path, ridge) =>
    `<path d="${path}"><animate attributeName="d" dur="${animation.seconds}s" repeatCount="indefinite" values="${[...frames, frames[0]].map(paths => paths[ridge]).join(';')}"/></path>`).join('');
}
