import * as T from 'three';
import { noise, smooth, clamp, seedRandom } from './height.js';
import { sides, TAU } from './geometry.js';
import { nearby, place, positions, street, east, dales, west, ridge } from './plan.js';
const { sin, cos, max, min, abs, PI, hypot } = Math;
const signed = (a, k) => Math.sign(a) * abs(a) ** k;
const blend = (a, b, t) => a + (b - a) * t;
export function landscape(g, m, plants, height, obstacles) {
  const rand = seedRandom(7772);
  m = { ...m, rock: m.rock.clone(), edge: m.edge.clone(), weathered: m.weathered.clone() };
  const rockCoats = [m.rock, m.edge, m.weathered];
  function age(geo, mat) {
    if (!rockCoats.includes(mat)) return;
    const pos = geo.attributes.position,
      n = geo.attributes.normal;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i),
        bias = smooth(
          -0.08,
          0.86,
          n.getY(i) * 0.8 + noise(x / 4.6, z / 6) * 0.36 + noise(y / 13, x / 26) * 0.32,
        );
      const stain = noise(x * 0.462 + z * 0.51, y * 0.023);
      const line = abs(noise(x * 0.022 + y * 0.43, z * 0.019 + noise(x * 0.19, z * 0.21) * 0.031));
      const lichen = smooth(0.31, 0.8, bias + noise(y * 0.41, x * 0.24) * 0.22);
      const k = clamp(
        0.82 +
          0.14 * stain +
          0.15 * noise(x / 23 + z / 31, y / 7) -
          0.31 * (1 - smooth(0.006, 0.097, line)),
      );
      colors.set(
        [k * (1 - 0.79 * lichen), clamp(k * (0.96 + 0.17 * bias)), k * (0.97 - 0.53 * lichen)],
        3 * i,
      );
    }
    geo.setAttribute('color', new T.BufferAttribute(colors, 3));
    mat.vertexColors = true;
  }

  function spire(
    x,
    y,
    z,
    profile,
    {
      quality = 0,
      front = 0,
      power = 0.77,
      rough = 0.079,
      coat = m.rock,
      trees = 0,
      brush = 0,
      exclude = false,
      woods = 0,
    } = {},
  ) {
    const phi = rand() * 25,
      ca = cos(front),
      sa = sin(front);
    const a = quality === 2 ? 88 : quality ? 40 : 21,
      b = quality === 2 ? 222 : quality ? 64 : 28;
    const bottom = profile[0][0],
      top = profile.at(-1)[0];
    const radii = profile.map((p) => p[2] + p[3]);
    const diameter = radii.reduce((a, b) => a + b, 0) / profile.length;
    let minX = Infinity,
      maxX = -Infinity,
      minZ = Infinity,
      maxZ = -Infinity;
    const f = (u, t) => {
      const h = blend(bottom, top, t);
      let i = 1;
      while (i < profile.length - 1 && profile[i][0] < h) i++;
      const p = profile[i - 1],
        q = profile[i],
        v = clamp((h - p[0]) / (q[0] - p[0]));
      const s = (k) => blend(p[k] ?? 0, q[k] ?? 0, v * 0.76 + 0.24 * smooth(0, 1, v));
      const angle = TAU * u,
        du = cos(angle),
        dv = sin(angle);
      const l = phi + du * 2.1 + kink(h, phi),
        r = dv * 2.35 + phi - h * 0.006;
      const layer = noise(l + h * 0.044, r + h * 0.015);
      const joint = Math.abs(noise(l * 1.91, r * 2.14));
      const blocks = 1 - smooth(0.014, 0.137, joint);
      const grain = noise(phi + h * 0.26 + du * 16, dv * 15 - h * 0.07);
      const beds = abs(noise(phi + du * 0.72 + h * 0.001, dv * 0.24 + h * 0.086));
      const ridge =
        1 +
        rough *
          (noise(l, r) * 1.11 +
            layer * 0.47 +
            grain * 0.37 -
            blocks * 0.88 -
            (1 - smooth(0.012, 0.092, beds)) * 0.61);
      const side = s(1) + s(2) * signed(du, power) * ridge;
      const depth = s(4) + s(3) * signed(dv, power) * ridge;
      const X = x + ca * depth + sa * side,
        Z = z + ca * side - sa * depth;
      const H = y + h + min(top - h, diameter) * rough * (0.15 * grain + 0.22 * layer);
      const foot = t < 0.53 ? min(0, height(X, Z) - y - bottom - 16) * (1 - smooth(0, 0.53, t)) : 0;
      const dome = smooth(0.46, 1, t) * min(diameter * 0.121, (top - bottom) * 0.139);
      const crest =
        dome * (noise(0.015 * X, 0.021 * Z) * 0.79 - 0.22 * dv + 0.07 * du) * min(1, s(2) / 7);
      return [X, H + foot + crest, Z];
    };
    g.sheet(
      coat,
      a,
      b,
      (u, v) => {
        const p = f(u, v);
        if (v > 0.05) {
          minX = min(minX, p[0]);
          maxX = max(maxX, p[0]);
          minZ = min(minZ, p[2]);
          maxZ = max(maxZ, p[2]);
        }
        return p;
      },
      max(1, Math.round((PI * diameter) / 18)),
      (top - bottom) / 17,
    );
    if (!exclude) obstacles.push([minX, minZ, maxX, maxZ, y + top]);
    for (let i = 0; i < trees + brush; i++) {
      const pine = i < trees,
        u = Math.floor(rand() * a) / a,
        v = Math.round(b * (pine ? 0.955 + rand() * 0.044 : 0.24 + rand() * 0.73)) / b;
      const [X, H, Z] = f(u, v);
      if ((nearby(X, Z)?.d ?? 49) < 6 || H < height(X, Z) - 1) continue;
      const d = 1.3 + 2.1 * rand();
      if (pine) plants.tree(X, H - 0.21, Z, 3.6 + 4.5 * rand(), true, quality ? 'rock' : false);
      else
        for (let j = 0; j < 4; j++) {
          const [x0, y0, z0] = f((u + (j % 2) / a) % 1, max(0.02, v - Math.floor(j / 2) / b));
          plants.clump(x0, y0, z0, d * 1.37, d * 0.72, d * 1.39, true, 0.89 + rand() * 0.38);
        }
    }
    const blendRand = seedRandom(Math.round(5331 + x * 16 + z));
    for (let i = 0; i < woods; i++) {
      const u = Math.round(blendRand() * a) / a,
        t = max(
          0.64,
          min(0.987, 0.923 + 0.116 * (blendRand() - 0.34) + 0.065 * noise(u * 18, x / 78)),
        );
      const [X, Y, Z] = f(u, Math.round(t * b) / b);
      if ((nearby(X, Z)?.d ?? 49) < 7 || Y < height(X, Z) - 0.7) continue;
      const r = 3.4 + blendRand() * 5.8;
      plants.clump(X, Y + 0.39, Z, r * 1.25, 0.74 * r, r * 1.28, false, 0.82 + blendRand() * 0.66);
    }
    return f;
  }
  function kink(h, seed) {
    return 0.09 * sin(seed + h * 0.083) + 0.034 * sin(seed * 3 + h * 0.31);
  }
  function tor(x, z, H, r, d, lean = 0, opts = {}) {
    const ground = height(x, z),
      size = max(8, H - ground),
      bottom = min(ground - 14, H - 42);
    const x0 = rand() * 0.17,
      shift = (rand() - 0.5) * 0.32;
    const p = [
      [bottom - H, -lean, 1.46, 1.26],
      [-size * 0.73, -lean * 0.81, 1.12 + shift, 1.14],
      [-size * 0.49, -lean * 0.65, 1.023, 1 + shift * 0.56],
      [-size * 0.37, -lean * 0.34, 0.969 - shift * 0.55, 0.93],
      [-size * 0.246, -lean * 0.14, 0.936, 0.881 + shift * 0.63],
      [-size * (0.148 + x0 * 0.23), 0, 0.825, 0.775],
      [-size * 0.072, lean * 0.11, 0.613 - x0 * 0.62, 0.526],
      [-size * 0.021, lean * 0.167, 0.336, 0.292],
      [0, lean * 0.25, 0.001, 0.001],
    ];
    spire(
      x,
      H,
      z,
      p.map(([y, s, u, v]) => [y, s, r * u, d * v, lean * v * 0.29]),
      { woods: H > 150 ? 105 : 48, ...opts },
    );
  }

  // The iron pavilion sits on a short weathered cap, above the tapering bluff.
  spire(
    -156,
    0,
    -142,
    [
      [-42, -16, 61, 69],
      [12, -8, 53, 57],
      [47, -4, 37, 43],
      [92, -2, 24, 28],
      [115, 1, 25, 24],
      [142, 2, 18, 19],
      [161, 1, 16, 18],
      [175, 1.7, 13, 12],
      [184, 0.5, 10.2, 12],
      [192, 0, 8, 7.4],
      [199, 0, 6.1, 6.1],
      [201, 0, 4.8, 4.3],
      [202, 0, 3.1, 3.1],
      [202.12, 0, 0.01, 0.01],
    ],
    { quality: 2, power: 0.78, rough: 0.093, brush: 108 },
  );
  for (let i = 0; i < 17; i++) {
    const phi = TAU * rand(),
      r = 12 + rand() * 21;
    const x = -156 + r * sin(phi),
      z = -142 + r * cos(phi);
    tor(x, z, 163 - r * 2 + rand() * 17, 10 + rand() * 8, 9 + rand() * 6, rand() * 5, {
      brush: 17,
      woods: 31,
    });
  }
  g.flush('香炉峰 · 丹霞孤峰', age);
  // Sheer ribbed north face beneath the lane, exposed where frost split the summit.
  const ledge = (u, v) => {
    const p = street.path[Math.floor(u * (street.path.length - 1))];
    const H = 12 + v * (p.y - 12);
    const split = noise(p.s / 14, H * 0.008),
      fracture = noise(p.s / 5, H * 0.021);
    const run =
      5.7 +
      smooth(0.004, 0.62, 1 - v) * 48 +
      smooth(0.57, 0.91, 1 - v) * 51 +
      (1 - smooth(0.88, 1, v)) * (13.51 * split + 2.39 * fracture + 3 * noise(p.s * 0.03, H * 0.211));
    return [p.x + p.nx * run, H - 1.33 + noise(u * 74, H * 0.22) * 0.82, p.z + p.nz * run];
  };
  g.sheet(m.rock, 393, 175, ledge, 32, 12);
  for (let j = 0; j < 1180; j++) {
    const u = rand(),
      v = 0.177 + rand() * 0.77,
      [x, y, z] = ledge(u, v);
    if ((nearby(x, z)?.d ?? 49) < 4.1) continue;
    if (noise(x / 29, z / 19) + 0.5 * noise(x / 4, y / 5) < -0.141 && v < 0.89) continue;
    if (j % 19 === 0 && (nearby(x, z)?.d ?? 49) > 9.2)
      plants.tree(x, max(y, height(x, z)) - 0.94, z, 5.2 + rand() * 3, true, 'rock');
    for (let n = 0; n < 5; n++) {
      const U = clamp(u + (rand() - 0.5) * 0.031),
        V = clamp(v + (rand() - 0.5) * 0.066);
      const [X, Y, Z] = ledge(U, V);
      if ((nearby(X, Z)?.d ?? 49) < 4.3) continue;
      const h = max(height(X, Z), Y),
        r = 1.9 + rand() * 4.1;
      plants.clump(X, h - 0.21, Z, r * 1.45, r * 0.85, r * 1.29, false, 0.66 + rand() * 0.61);
    }
  }
  for (let i = 0; i < street.path.length; i += 19) {
    const p = street.path[i];
    if (abs(p.x + 156) < 33 || p.s < 14 || street.path.at(-1).s - p.s < 14) continue;
    const [x, , z] = place(p, 7.81 + rand() * 1.75);
    if ((nearby(x, z)?.d ?? 49) < 6.5) continue;
    const y = height(x, z);
    plants.tree(x, y - 0.39, z, 5.77 + rand() * 2.5, rand() < 0.53, 'grove');
    const [X, , Z] = place(p, -18.96);
    plants.tree(X, height(X, Z) - 0.51, Z, 10.8 + rand() * 7.7, rand() < 0.52, 'grove');
  }
  for (let j = 0; j < 14; j++) {
    const x = -356 + j * 18,
      z = 44 + 12 * sin(j * 0.75);
    const h = 102 + rand() * 33;
    if ((nearby(x, z)?.d ?? 49) < 34) continue;
    tor(x, z, h, 16 + rand() * 7, 15 + rand() * 7, 3, {
      quality: 1,
      brush: 51,
      trees: 3,
      woods: 95,
      exclude: true,
    });
  }
  for (let j = 0; j < 19; j++) {
    const x = -423 + j * 29,
      z = 137 + 13 * cos(j);
    if (abs(x + 156) < 47) continue;
    tor(x, z, 169 + rand() * 39, 19 + rand() * 12, 21 + rand() * 15, 4, {
      quality: 1,
      brush: 31,
      woods: 61,
      exclude: true,
    });
  }
  for (const [x, z, H, r, d] of [
    [-160, 181, 263, 34, 24],
    [-110, 164, 241, 25, 31],
    [-215, 174, 247, 23, 28],
  ]) {
    tor(x, z, H, r, d, 4, { quality: 2, brush: 132, woods: 126, trees: 9, exclude: true });
  }
  const fold = seedRandom(1317);
  for (let j = 0; j < 1209; j++) {
    const x = -435 + fold() * 168,
      z = 56 + fold() * 87;
    if ((nearby(x, z)?.d ?? 49) < 26) continue;
    const r = 3.25 + fold() * 7.1;
    plants.clump(x, height(x, z) - 0.4, z, r, r * 0.82, r * 1.23, true, 0.76 + fold() * 0.29);
  }
  g.flush('月华街 · 玉屏、东钟、西鼓', age);
  // Overhangs are vertical fields. Recesses are cut before applying strata,
  // so each shrine shares the same bedding planes as its neighbouring alcove.
  function escarpment(cx, y, z, w, h, overhang, shrines = []) {
    const face = (u, v) => {
      const x = (u - 0.5) * w,
        t = (h + 16) * v - 16;
      let recess = 0;
      for (const X of shrines) {
        const d = Math.hypot((x - X) / 4.29, max(0, t - 2.92) / 4.11);
        recess += 3.2 * (1 - smooth(0.49, 1, d));
      }
      const joints = noise(x * 0.077, t * 0.029),
        ribs = noise(x * 0.36 + 0.071 * sin(t * 0.41), t * 0.023);
      const k = 0.62 * joints + 0.39 * ribs + 0.21 * noise(x * 0.42, t * 0.73) + 0.37 * cos(x * 0.22);
      const s = smooth(8.12, 19, t) * overhang;
      return [cx + x, y + t, z + s - recess + 1.54 * k + smooth(0.71, 1, v) * (-21 + 3.1 * joints)];
    };
    g.sheet(m.rock, 202, 147, face, w * 0.11, h * 0.16);
    for (let i = 0; i < 253; i++) {
      const v = 0.54 + rand() * 0.44,
        [X, Y, Z] = face(rand(), v);
      if ((nearby(X, Z)?.d ?? 49) < 6) continue;
      const r = 2.1 + rand() * 3.1;
      plants.clump(X, Y, Z, r, r * 0.732, r * 1.11, rand() < 0.45, 0.79 + rand() * 0.49);
      if (i % 21 === 0) plants.tree(X, Y - 0.41, Z, 3.8 + rand() * 7, true, 'rock');
    }
    for (const s of sides) {
      const boundary = (u, v) => {
        const [X, Y, Z] = face((1 + s) / 2, v);
        return [X + u * s * 8, Y, Z - u * 30];
      };
      g.sheet(m.weathered, 18, 147, boundary, 4, h * 0.16);
    }
    for (const X of shrines) {
      const x = cx + X;
      g.at(x, y, z + 2, 0, () => {
        g.box(m.base, 0, -0.71, 0, 7.23, 1.53, 4.75);
        g.box(m.lacquer, 0, 2.51, 0.4, 5.21, 5.13, 0.32);
        g.box(m.frame, 0, 1.85, 0.69, 2.36, 3.64, 0.26);
        for (const d of sides) {
          g.pillar(m.lacquer, d * 1.72, 1.9, 1.82, 0.111, 0.111, 4.31);
          g.box(m.cap, d * 1.72, 4.11, 1.97, 0.31, 0.39, 1.21);
          g.oval(m.brass, d * 1.43, 3.31, 1.96, 0.19, 0.23, 0.18);
        }
        g.box(m.tile, 0, 4.35, 1.38, 4.91, 0.31, 1.88);
        g.box(m.paving[1], 0, 0.19, 1.81, 3.31, 0.21, 0.92);
      });
    }
    return face;
  }
  escarpment(-801, 111, 174, 88, 56, 13);
  tor(-845, 156, 143, 16, 12, 2, { brush: 24 });
  tor(-771, 155, 159, 13, 16, 2, { brush: 31 });
  g.flush('玉虚宫 · 丹崖覆檐', age);
  const stone = escarpment(386, 148, -145, 72, 38, 5.2);
  const shrinesFace = escarpment(218, 156, -105.6, 62, 53, 5.46, [-19.5, -9.75, 0, 9.75, 19.5]);
  g.flush('真仙洞府 · 五洞与香案', age);
  function inscription(surface, text, w, h, x0, y0, rockWidth, rockHeight, style) {
    // Project lettering on the exact same piecewise-linear surface as the cliff.
    const nx = 202,
      ny = 147;
    g.sheet(m.lettering(text, style), Math.ceil(w * 16), Math.ceil(h * 16), (u, v) => {
      const xx = nx * (0.5 + ((u - 0.5) * w + x0) / rockWidth),
        yy = (ny * (16 + (v - 0.5) * h + y0)) / (rockHeight + 16);
      const a = Math.floor(xx),
        b = Math.floor(yy),
        fx = xx - a,
        fy = yy - b;
      const p = surface(a / nx, b / ny),
        q = surface((a + 1) / nx, (b + 1) / ny);
      const r = fx > fy ? surface((a + 1) / nx, b / ny) : surface(a / nx, (b + 1) / ny);
      return p.map(
        (value, k) =>
          value * (1 - max(fx, fy)) +
          q[k] * min(fx, fy) +
          r[k] * abs(fx - fy) +
          (k === 2 ? 0.091 : 0),
      );
    });
  }
  inscription(stone, '壽', 6.1, 7.2, 0, 5.2, 72, 38, 'gold');
  inscription(shrinesFace, '秀神開天', 17.11, 4.23, 0, 10.12, 62, 53, 'chalk');
  const shrines = ['八仙洞', '圓通洞', '羅漢洞', '雨君洞', '文昌洞'];
  for (let j = 0; j < 5; j++)
    g.panel(m.lettering(shrines[j], 'plaque'), 237.5 - 9.75 * j, 159.86, -101.45, 2.58, 0.69);
  g.flush('寿字岩 · 摩崖题刻', age);
  const q = positions.gate1;
  g.at(...place(q), q.angle, () => {
    const aCurve = new T.CatmullRomCurve3(
      [
        [0, -14, 8.12],
        [0, 2.7, 7.3],
        [-1, 9, 6.9],
        [-0.71, 13.1, 4.9],
        [0, 15.4, -1],
        [0.83, 13.5, -8],
        [0, 2, -11],
        [0, -14, -11],
      ].map((p) => new T.Vector3(...p)),
    );
    g.sheet(
      m.rock,
      49,
      135,
      (u, v) => {
        const p = aCurve.getPoint(v),
          n = aCurve.getTangent(v);
        const a = u * TAU,
          k =
            1 +
            noise(2.8 * sin(a) + v * 2, cos(a) + v * 12) * 0.139 +
            noise(12 * sin(a), v * 50) * 0.077;
        const r = (2.64 + v * v * 7.4) * k;
        return [p.x + r * 1.1 * sin(a), p.y - n.z * r * cos(a), p.z + n.y * r * cos(a)];
      },
      3,
      7,
    );
  });
  tor(289, -150, 181, 9.2, 8.1, 2, { brush: 33, trees: 3, exclude: true });
  const skirts = seedRandom(3316);
  for (let i = 0; i < 134; i++) {
    const x = 286 + skirts() * 19,
      z = -139 + skirts() * 7.56;
    if ((nearby(x, z)?.d ?? 49) < 4.21) continue;
    const y = height(x, z),
      r = 0.53 + skirts() * 1.41;
    g.oval(i % 4 ? m.rock : m.moss, x, y - 0.14, z, r, r * 0.65, r * 0.71, skirts() * 0.3, 8, 6);
    if (i % 3 === 0)
      plants.clump(x, y + 0.46, z, r * 0.95, r * 0.76, r * 0.96, true, 0.74 + skirts() * 0.39);
  }
  g.flush('一天门 · 象鼻岩', age);
  // A natural recess in the north flank of Dusong. The trail rises along
  // the lip. Keep the inward surface continuous under the rock overhang.
  const caveSpot = west.stops.cave;
  // A full-height sandstone skin, with both end margins and the rounded
  // shoulder blended beneath the corresponding terrain triangles.
  const ledge2 = (u, v) => {
    const i = Math.round(caveSpot - 185 + u * 678);
    const p = west.path[i];
    const side = smooth(0.01, 0.15, u) * (1 - smooth(0.79, 0.989, u));
    const hTop = 265 + noise(p.s * 0.042, 5) * 5.4 + noise(u * 27, 4.34) * 3.7;
    const y = -26 + v * (hTop - p.y + 26);
    const k = smooth(0.05, 0.8, v);
    const offset = p.s - positions.cave.s;
    const cut = 1 - smooth(0.47, 1, hypot(offset / 16, max(0, y - 1.5) / 9.6));
    const rim = noise(offset * 0.41, y * 0.47) * 0.094 + noise(offset * 1.59, y * 0.71) * 0.043;
    const hollow =
      1 - smooth(0.34, 0.89, hypot((offset - 0.35 * y + 1.1) / 5.94, (y - 3.44) / 4.12) + rim);
    const groove = 1 - smooth(0.012, 0.11, abs(noise(p.s * 0.19, y * 0.026)));
    const layer = 1 - smooth(0.013, 0.17, abs(noise(p.s * 0.012, y * 0.29)));
    const texture =
      2.9 * noise(p.s / 11, y * 0.022) +
      1.61 * noise(p.s * 0.16, y * 0.075) +
      0.47 * noise(p.s * 0.39, y * 0.48) +
      groove +
      layer;
    const deep =
      4.64 +
      6.12 * cut +
      5.34 * hollow +
      texture * (0.29 + 0.7 * k) +
      3.1 * smooth(8, 51, y) +
      7.2 * smooth(0.21, 0.86, v) +
      21 * smooth(0.83, 1, v) +
      7 * (1 - smooth(0.04, 0.19, v));
    const d = deep + 12 * (1 - side);
    const [x, h, z] = place(p, -max(3.48, d), y);
    const a = height(x, z) - 4.9;
    return [x, blend(min(h, a), h, side * (1 - smooth(0.918, 1, v))), z];
  };
  // Increase the shell resolution at the recess, keeping the path and
  // surrounding hillside independent of the hand-built access steps.
  g.sheet(m.rock, 678, 237, ledge2, 37, 17);
  const cliff = positions.cave;
  const grotto = seedRandom(38451);
  g.at(cliff.x, cliff.y, cliff.z, cliff.angle, () => {
    // Sloping sandstone bench worn into the foot of the cliff. Its upper
    // surface meets the risers just under the lip of each tread.
    function sill(x, d) {
      const offset = abs(x + 0.21 - 0.42 * sin(0.36 * d));
      const rise = min(2.59, 0.293 * (d - 1.65));
      const joints =
        0.47 * noise(x * 1.15, d * 0.41) +
        0.32 * noise(x * 3.2, d * 0.62) +
        0.063 * noise(x * 4.8, d * 3.16);
      const flanks = smooth(0.65, 3.8, offset);
      const block = 1 - smooth(0.2, 1.0, abs(d - 9.3) / 11);
      const ledge =
        rise -
        0.219 -
        min(2.76, 0.68 * max(0, offset - 0.8)) +
        flanks * (0.25 + 0.34 * block + joints);
      return ledge - 4 * (smooth(10.4, 13, offset) + smooth(16, 18, d) + 1 - smooth(0.6, 1.66, d));
    }
    g.sheet(
      m.rock,
      164,
      142,
      (u, v) => {
        const x = 26 * u - 13,
          d = 0.5 + v * 17.75;
        return [x, sill(x, d), -d];
      },
      5.8,
      4.4,
    );
    const debris = seedRandom(2246);
    for (let i = 0; i < 430; i++) {
      const d = 2.7 + 11 * debris();
      const r = 0.048 + 0.88 * debris() ** 3;
      const x = (i % 2 ? 1 : -1) * (1.81 + 1.47 * r + debris() * 5.49);
      g.oval(
        rockCoats[i % 3],
        x,
        sill(x, d) - 0.041,
        -d,
        1.31 * r,
        0.7 * r,
        r * (0.87 + debris()),
        debris() * 0.52,
        7,
        5,
      );
    }
    for (let j = 0; j < 25; j++) {
      const d = 1.675 + j * 0.362,
        rise = 0.107 * j + 0.012;
      const x = 0.22 * sin(j * 0.18) - 0.019 * j;
      const width = 1.401 + 0.102 * grotto();
      g.box(m.edge, x, rise * 0.5 - 1.421, -d, width * 0.98, rise + 2.672, 0.371);
      g.box(j % 3 === 0 ? m.weathered : m.rock, x, rise - 0.101, -d, width, 0.19, 0.36);
      for (const sign of sides) {
        if (grotto() < 0.23) continue;
        const size = 0.157 + 0.216 * grotto();
        g.oval(
          j % 4 === 0 ? m.edge : m.rock,
          x + sign * (0.75 + size * 0.59),
          rise - 0.156,
          -d,
          size,
          size * 0.741,
          size * 1.27,
          sign * 0.26,
          9,
          6,
        );
      }
    }
    for (let j = 0; j < 100; j++) {
      const x = 2.23 * (grotto() - 0.5);
      const r = 0.1 + 0.243 * grotto();
      const d = 10.613 + 2.767 * grotto();
      g.oval(
        m.weathered,
        x,
        2.46 + (d - 10.61) * 0.063,
        -d,
        r,
        0.071 + r * 0.44,
        r * 1.46,
        0.056,
        8,
        5,
      );
    }
    g.box(m.edge, -0.16, -0.24, -12.23, 3.19, 5.63, 3.42);
    g.box(m.weathered, -0.16, 2.593, -12.23, 3.11, 0.139, 3.38);
  });
  const grow = seedRandom(8613);
  for (let j = 0; j < 1230; j++) {
    const u = grow(),
      v = 0.22 + grow() * 0.76;
    if (noise(u * 11, v * 3) + 0.44 * noise(u * 39, v * 8) < -0.27 && v < 0.76) continue;
    const [X, Y, Z] = ledge2(u, v);
    if ((nearby(X, Z)?.d ?? 49) < 6 || height(X, Z) > Y + 1.6) continue;
    const r = 2.2 + 4.11 * grow();
    plants.clump(X, Y - 0.04, Z, r * 1.51, r * 0.81, r * 1.77, true, 0.71 + grow() * 0.41);
    if (j % 37 === 0) plants.tree(X, Y - 0.44, Z, 4.11 + grow() * 3.1, true, 'rock');
  }
  g.flush('方腊洞 · 独耸峰北壁', (geo, mat) => {
    age(geo, mat);
    const { position: p, color: c } = geo.attributes;
    if (!c) return;
    // Occlusion deepens beneath the overhang, including on the treads.
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) - cliff.x,
        z = p.getZ(i) - cliff.z,
        y = p.getY(i) - cliff.y;
      const along = x * cliff.nz - z * cliff.nx;
      const depth = -x * cliff.nx - z * cliff.nz;
      if (depth < 3 || depth > 22 || abs(along) > 15 || y > 11) continue;
      const shade =
        smooth(4, 15.1, depth) * (1 - smooth(0.48, 1.05, hypot(along / 13, max(0, y - 1) / 9.8)));
      const occlusion = (1 - shade * 0.953) ** 1.8;
      c.setXYZ(i, c.getX(i) * occlusion, c.getY(i) * occlusion, c.getZ(i) * occlusion);
    }
  });
  // Isolated joints shade the narrow western pass.
  const p = positions.slit;
  for (const d of sides)
    g.at(...place(p, d * 6.39), p.angle, () => {
      g.sheet(
        m.edge,
        91,
        76,
        (u, v) => {
          const x = 21 * (u - 0.5),
            h = v * 43 - 12;
          return [
            x,
            h,
            -d *
              (2.51 +
                0.62 * sin(x * 1.22) +
                noise(x / 3, h / 8) * 0.76 +
                noise(x * 0.76, h * 0.88) * 0.54),
          ];
        },
        4,
        5,
      );
    });
  g.flush('一线天 · 陡壁夹道', age);
  for (const section of [east, dales, west, ridge]) {
    let last = 0;
    for (const p of section.path) {
      if (
        p.s - last < 39 ||
        p.id ||
        (p.zone === 'east' && p.x < 480) ||
        (p.zone === 'west' && p.x < -959 && p.z > 40)
      )
        continue;
      last = p.s;
      const side = rand() > 0.5 ? 1 : -1;
      const [x, , z] = place(p, side * (32 + rand() * 32));
      if ((nearby(x, z)?.d ?? 49) < 32) continue;
      const h = height(x, z) + 18 + rand() * 24;
      tor(x, z, h, 8 + rand() * 7, 11 + rand() * 6, 2, {
        quality: 1,
        brush: 26,
        woods: 53,
        trees: 3,
      });
    }
    g.flush('白岳丹霞 · ' + section.path[0].label, age);
  }

  // Dense aprons of woodland immediately behind the living quarters.
  const back = seedRandom(32818);
  for (let j = 0; j < 1420; j++) {
    const p = street.path[Math.floor(street.path.length * (0.59 + back() * 0.394))];
    if (p.x > -206) continue;
    const d = 22 + back() * 31;
    const [x, , z] = place(p, -d);
    const y = height(x, z);
    if ((nearby(x, z)?.d ?? 49) < 19 || y < 145) continue;
    const r = 3.16 + back() * 6.21;
    plants.clump(x, y - 0.26, z, r, r * 0.88, r * 1.28, back() > 0.45, 0.81 + back() * 0.5);
    if (j % 31 === 0) plants.tree(x, y - 0.59, z, 9 + back() * 7.1, true, 'grove');
  }
  for (let j = 0; j < 12; j++) {
    const p = street.path[Math.floor(street.path.length * (0.665 + j * 0.0292))];
    const [x, , z] = place(p, -(37 + 7 * back()));
    if ((nearby(x, z)?.d ?? 49) < 33 || p.x > -232) continue;
    const h = height(x, z) + 7 + back() * 17;
    tor(x, z, h, 11 + back() * 6, 14 + back() * 4, 1.6, {
      quality: 1,
      brush: 17,
      woods: 62,
      trees: 4,
      exclude: true,
    });
  }
  for (let j = 0; j < 1085; j++) {
    const a = TAU * back(),
      r = 58 + back() * 114;
    const x = -1125 + cos(a) * r,
      z = 215 + sin(a) * r;
    const dist = nearby(x, z)?.d ?? 49;
    if (dist < 8 || (abs(x + 1151) < 18 && z < 118)) continue;
    const t = 4 + back() * 9.8;
    plants.clump(x, height(x, z) - 0.18, z, t, t * 0.69, t * 1.32, back() > 0.5, 0.82 + back() * 0.5);
  }
  g.flush('天街后山 · 林坡与峰肩', age);
}
