import * as T from 'three';
import { noise, clamp, smooth, seedRandom, heng } from './height.js';
import { cable, place, nearby } from './plan.js';
import { workshop } from './geometry.js';

const { cos, PI } = Math;
// Both axes wrap for continuous flowing river highlights.
function pattern(kind, seed) {
  const width = 256,
    height = 512,
    pixels = new Uint8Array(width * height * 4),
    rand = seedRandom(seed);
  for (let j = 0; j < height; j++)
    for (let i = 0; i < width; i++) {
      const u = i / width,
        v = j / height;
      const field = (sx, sy) =>
        noise(sx * u + seed, sy * v) * (1 - v) + noise(sx * u + seed, sy * (v - 1)) * v;
      let a, t;
      {
        const wave =
          0.32 * field(3, 29) +
          0.27 * field(9, 76) +
          0.4 * field(11, 128) +
          0.28 * field(33, 196) +
          0.04 * (rand() - 0.5);
        t = clamp(0.73 + wave * 0.137);
        a = 1;
      }
      pixels.set([t * 238, t * 248, t * 255, a * 255], 4 * (i + j * width));
    }
  if (kind === 'pool')
    for (let j = 0; j < height; j++)
      for (let i = 1; i < 41; i++)
        for (let c = 0; c < 3; c++) {
          const k = 4 * (j * width + i - 1) + c,
            b = 4 * (j * width + width - i) + c;
          pixels[k] = pixels[k] * smooth(0, 40, i) + pixels[b] * (1 - smooth(0, 40, i));
        }
  const map = new T.DataTexture(pixels, width, height);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipMapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  map.userData.keepAlpha = kind !== 'pool';
  return map;
}

export function channels(scene, g, m, height) {
  const rand = seedRandom(9301);
  const ripples = pattern('pool', 998);
  const water = new T.MeshStandardMaterial({
    name: '横江 · 波光',
    color: 0x385f41,
    map: ripples,
    bumpMap: ripples,
    bumpScale: 0.036,
    roughness: 0.217,
    side: T.DoubleSide,
  });
  g.sheet(
    water,
    981,
    7,
    (u, v) => {
      const x = (u - 0.5) * 4380,
        p = heng(x);
      return [x, p.y + 0.023 * Math.cos(x * 0.53), p.z + p.width * (0.5 - v) * 2.54];
    },
    216,
    10,
  );
  for (let i = 0; i < 1722; i++) {
    const x = 374 + rand() * 1728,
      p = heng(x),
      z = p.z + Math.sign(rand() - 0.5) * p.width * (1.02 + rand() * 0.21);
    if ((nearby(x, z)?.d ?? 49) < 10) continue;
    const h = height(x, z);
    g.oval(
      i % 3 ? m.edge : m.moss,
      x,
      h - 0.3,
      z,
      0.41 + rand() * 2,
      0.6 + rand() * 1.15,
      0.31 + rand() * 1.41,
      rand() * 0.61,
      7,
      5,
    );
  }
  g.flush('横江 · 河滩与江水');
  const angles = Math.atan2(
    cable.path.at(-1).x - cable.path[0].x,
    cable.path.at(-1).z - cable.path[0].z,
  );
  const frame = m.iron.clone();
  frame.name = '索道 · 车体';
  frame.color.set(0xad3b20);
  const pane = m.glass.clone();
  pane.name = '索道 · 车窗';
  pane.color.set(0x396173);
  const carriage = (tool, open) => {
    tool.box(frame, 0, -0.12, 0, 2.88, 0.21, 3.58);
    tool.box(frame, 0, 2.44, 0, 2.95, 0.16, 3.65);
    tool.tube(
      m.iron,
      [
        [0, 2.47, 0.62],
        [0, 3.03, 0.62],
        [0, 3.61, -0.26],
        [0, 4.62, -0.34],
      ],
      0.098,
      7,
    );
    for (const d of [-1, 1]) {
      tool.box(frame, d * 1.39, 0.34, 0, 0.084, 0.75, 3.5);
      if (!open) tool.box(pane, d * 1.39, 1.44, 0, 0.076, 1.57, 3.5);
      for (const h of [0.71, 1.09, 2.26]) tool.box(m.iron, d * 1.39, h, 0, 0.084, 0.05, 3.5);
      for (let i = 0; i < 4; i++)
        tool.pillar(m.iron, d * 1.39, 1.19, -1.73 + i * 1.15, 0.044, 0.044, 2.46, 6);
      if (!open) {
        tool.box(frame, 0, 0.34, 1.72 * d, 2.76, 0.74, 0.094);
        tool.box(pane, 0, 1.53, 1.72 * d, 2.76, 1.73, 0.085);
      }
    }
  };
  for (const dx of [0, 6.5]) {
    const pts = cable.path.filter((p, i) => i % 15 === 0).map((p) => place(p, dx, 4.62));
    g.tube(m.iron, pts, 0.064, 7);
  }
  for (let i = 80; i < 1530; i += 157) {
    const p = cable.path[i],
      [x, y, z] = place(p, 6.5, 0);
    g.at(x, y, z, angles, () => carriage(g, false));
  }
  for (let i = 70; i < 1500; i += 213) {
    const p = cable.path[i],
      [x, y, z] = place(p, 3.25, 0);
    const h = Math.max(7, y - height(x, z) + 7);
    g.at(x, y, z, angles, () => {
      g.pillar(m.prop, 0, 4 - h * 0.5, 0, 0.66, 0.42, h, 8);
      g.box(m.prop, 0, 4.35, 0, 8.35, 0.29, 0.52);
      for (const sign of [-1, 1]) {
        g.tube(
          m.prop,
          [
            [0, 0.39, 0],
            [sign * 3.4, 4.28, 0],
          ],
          0.146,
          6,
        );
        g.box(m.iron, sign * 3.01, 4.4, 0, 0.77, 0.33, 1.85);
      }
    });
  }
  function craft(tool, canopy = false) {
    tool.box(m.timber, 0, -0.16, 0, 2.94, 0.42, 7.46);
    for (const d of [-1, 1]) {
      tool.box(m.frame, d * 1.43, 0.18, 0, 0.113, 0.529, 7.38);
      if (canopy) {
        for (const k of [-1, 1]) {
          tool.pillar(m.timber, d * 1.3, 1.27, k * 2.72, 0.056, 0.049, 2.18, 6);
          tool.box(m.timber, 0, 0.56, k * 1.72, 2.85, 0.095, 0.43);
        }
        tool.sheet(m.tile, 11, 5, (u, v) => [
          d * 1.56 * u,
          2.35 + 0.81 * cos(u * PI * 0.5),
          6.56 * (v - 0.5),
        ]);
      }
      tool.tube(
        m.timber,
        [
          [d * 1.41, 0.43, -3.68],
          [d * 1.42, 0.33, 1.7],
          [d * 1.36, 0.54, 3.66],
        ],
        0.093,
        7,
        3,
      );
    }
    for (let j = -4; j <= 4; j++) tool.box(m.pineLight, 0, 0.043, j * 0.751, 2.73, 0.026, 0.735);
  }
  for (const x of [1021, 1100, 1179, 1232, 1391, 1440, 1499, 1536, 1776]) {
    const p = heng(x),
      z = p.z + (rand() - 0.5) * 56;
    g.at(x, p.y + 0.14, z, 2.07 + rand() * 0.27, () => craft(g, true));
  }
  g.flush('齐云索道 · 双索与横江游筏');
  let lift;
  if (typeof window !== 'undefined') {
    lift = new T.Group();
    const tool = workshop(lift);
    carriage(tool, true);
    tool.flush('索道轿厢');
    lift.visible = false;
    scene.add(lift);
  }
  return {
    update(t) {
      ripples.offset.x = t * 0.023;
      ripples.offset.y = t * 0.011;
    },
    ride(p, heading) {
      if (!lift) return;
      lift.visible = !!p && nearby(p.x, p.z)?.zone === 'cable';
      if (lift.visible) {
        lift.position.copy(p);
        lift.rotation.y = heading;
      }
    },
  };
}
