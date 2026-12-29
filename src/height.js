import { sections, nearby, cable, positions } from './plan.js';
export const extent = 18432,
  tile = 128;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export function smooth(a, b, x) {
  const v = clamp((x - a) / (b - a));
  return v * v * (3 - 2 * v);
}
export function seedRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const rand = seedRandom(372522);
const grain = Float32Array.from({ length: 65536 }, () => 2 * rand() - 1);
const sample = (i, j) => grain[(i & 255) + ((j & 255) << 8)];
export function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    u = smooth(i, i + 1, x),
    v = smooth(j, j + 1, z);
  return (
    (1 - v) * ((1 - u) * sample(i, j) + u * sample(i + 1, j)) +
    v * ((1 - u) * sample(i, j + 1) + u * sample(i + 1, j + 1))
  );
}
const mix = (a, b, u) => a + (b - a) * u;
const detailed = new Set();
const id = (i, j) => i + 512 * j;
for (const { path } of sections)
  for (const { x, z } of path) {
    for (const a of [-26, 26])
      for (const b of [-26, 26]) {
        detailed.add(id(Math.floor((x + a) / tile), Math.floor((z + b) / tile)));
      }
  }
export function level(i, j) {
  if (detailed.has(id(i, j))) return 2;
  const x = (i + 0.5) * tile,
    z = (j + 0.5) * tile,
    d = Math.max(Math.abs(x), Math.abs(z));

  if (d < 418) return 4;
  return d < 2160 ? 8 : d < 4500 ? 16 : d < 8000 ? 32 : d < 12600 ? 64 : 128;
}
export const plazas = [
  [1359, -1069, -135, 31, 18],
  [1232, -1244, -135, 31, 21],
  [positions.lower.x, positions.lower.z, -132, 22, 17],
  [825, -107, 155, 16, 12],
  [635, -153, 155, 18, 17],
  [218, -96, 156, 28, 11],
  [-156, 107, 165, 40, 37],
  [-801, 194, 111, 33, 23],
  [-158, 217, 285, 13, 12],
];
export function heng(x) {
  const d = x - 1300;
  const bend =
    (0.745 * d) / (1 + (d / 676) ** 2) + 312 * smooth(216, 910, d) + 731 * smooth(617, 1612, -d);
  return {
    z: -1150 - bend,
    width: 69.4 + smooth(85, 266, Math.abs(d)) * (9 + cosine(x)),
    y: -142.45,
  };
}
function cosine(x) {
  return Math.cos(x / 43) * 5;
}
export function createHeight(data) {
  const dem = new Int16Array(data);
  if (dem.length !== 1537 ** 2) throw new Error('Unexpected terrain.bin length');
  function raw(x, z) {
    const a = clamp(768 + x / 24, 0, 1536),
      b = clamp(768 + z / 24, 0, 1536);
    const i = Math.min(1535, Math.floor(a)),
      j = Math.min(1535, Math.floor(b)),
      k = i + j * 1537;
    return (
      0.25 * mix(mix(dem[k], dem[k + 1], a - i), mix(dem[k + 1537], dem[k + 1538], a - i), b - j)
    );
  }

  function height(x, z) {
    let h = raw(x, z);

    if (Math.max(Math.abs(x), Math.abs(z)) > 3810) return h;
    const rough =
      noise(x / 43, z / 38) * 3.35 + noise(x / 17, z / 14) * 2.3 + noise(x / 3.9, z / 5.1) * 0.7;
    h += rough;
    // North-facing amphitheatre between the crescent lane and the incense peak.
    if (x > -520 && x < 296 && z > -490 && z < 381) {
      const dx = x + 156;
      const d = Math.hypot(dx / 272, (z + 243) / 319);
      h = mix(
        h,
        Math.min(h, 1 + Math.max(z + 166, -80) * 0.27 + rough * 1.8),
        1 - smooth(0.793, 1.046, d),
      );
      const ridge = Math.hypot(dx / 254, (z - 209) / 96);
      h = mix(h, Math.max(h, 262 + rough * 1.7), 1 - smooth(0.4, 1.21, ridge));
    }
    if (x < -749 && x > -900 && z > 106 && z < 194) {
      const k = (1 - smooth(29, 57, Math.abs(x + 801))) * (1 - smooth(14, 39, Math.abs(z - 162)));
      h = mix(h, 144 + rough, k);
    }
    if (x < -900 && x > -1390 && z > -41 && z < 476) {
      const d = Math.hypot((x + 1125) / 124, (z - 215) / 112);
      const stratum = 265.4 + rough * 0.41 - smooth(0.4, 0.73, d) * 4.6;
      h = mix(h, stratum, 1 - smooth(0.69, 1.41, d + rough * 0.005));
    }
    for (const [X, Z, Y, a, b] of plazas) {
      if (Math.abs(x - X) > a + 91 || Math.abs(z - Z) > b + 91) continue;
      const d = Math.max(Math.abs(x - X) - a, Math.abs(z - Z) - b);
      h = mix(h, Y - 1.2, 1 - smooth(0, X === -156 ? 39 : 71, d));
    }
    const p = nearby(x, z);
    if (p) {
      const { zone, y, d, w, s, lateral } = p;
      let base = y - 0.91 + rough * 0.038;
      if (zone === 'cable') {
        const r = smooth(4, 43, Math.min(s, cable.path.at(-1).s - s));
        base = mix(base, Math.min(h, y - 34 + rough), r);
      }
      if (zone === 'west' && x < -968 && z > 78) {
        const into = smooth(3, 17, -lateral);
        base += into * Math.min(37, Math.max(0, 264.8 - y));
      }
      if (zone === 'street') {
        base += smooth(12, 20, -lateral) * 3.45 - smooth(3, 21, lateral) * 53;
        if (lateral > 3) base += rough * smooth(4, 22, lateral) * 1.82;
      }
      const village = zone === 'street' && lateral < 0;
      h = mix(
        base,
        h,
        smooth(village ? 17.1 : w + 3.27, village ? 46 : zone === 'court' ? 16 : 31, d),
      );
    }
    // Recess the underlying terrain under the cave cut in the cliff mesh.
    if (p?.zone === 'west' && p.lateral < 0 && Math.abs(p.s - positions.cave.s) < 24) {
      const mouth = 1 - smooth(11, 22, Math.abs(p.s - positions.cave.s));
      h = mix(h, Math.min(h, p.y - 1.02 + 0.086 * rough), mouth * (1 - smooth(19.5, 28.5, p.d)));
    }
    if (x > 514 && x < 561 && z > -124 && z < -60) {
      const span = Math.abs(x - 536.32);
      const cut = 8.08 * (1 - smooth(1.3, 6.25, span)) * (1 - smooth(6, 19, Math.abs(z + 92)));
      h -= cut;
    }
    if (z < -703 && Math.abs(x) < 2310) {
      const { z: center, y, width } = heng(x);
      const r = Math.abs(z - center) / width;
      const bed = y - 4.6 + smooth(0.79, 1.32, r) * 12.7 + rough * 0.24;
      const k = (1 - smooth(1.24, 2.71, r)) * (1 - smooth(2020, 2297, Math.abs(x)));
      h = mix(h, bed, k);
      if (p) h = Math.min(h, mix(p.y - 0.76, h, smooth(4.7, 10, p.d)));
    }
    return h;
  }
  return { raw, height };
}
export function walkwayHeight(x, z) {
  const p = nearby(x, z);
  return p && p.d < p.w + 0.08 ? p.y : null;
}
