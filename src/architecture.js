import { sides } from './geometry.js';
import { sections, positions, place, street, bridgeLocal, spanYaw } from './plan.js';
import { seedRandom } from './height.js';
const { sin, cos, abs, PI } = Math;
function plaque(g, m, name, x, y, z, w, h) {
  g.box(m.frame, x, y, z, w + 0.12, h + 0.11, 0.094);
  g.panel(m.lettering(name, 'plaque'), x, y, z + 0.049, w, h);
}
function roof(g, m, w, d, y, rise) {
  // Swept tiled eaves with raised corners, individual roll tiles and end caps.
  for (const side of sides) {
    const line = (u, v) => {
      const sweep = Math.pow(Math.abs(u * 2 - 1), 4);
      return [(u - 0.5) * w, y + rise * (1 - v) ** 1.55 + 0.63 * sweep * v ** 2, side * v * d * 0.5];
    };
    g.sheet(m.tile, 24, 7, (u, v) => line(side === 1 ? 1 - u : u, v), w, d * 0.5);
    const count = Math.round(w / 0.23);
    for (let i = 0; i <= count; i++) {
      const p = Array.from({ length: 6 }, (_, j) => line(i / count, j / 5));
      g.tube(i % 4 ? m.cap : m.tile, p, 0.051, 5);
    }
    g.tube(
      m.timber,
      Array.from({ length: 17 }, (_, i) => line(i / 16, 1)),
      0.106,
      7,
    );
    for (const x of sides)
      g.tube(
        m.cap,
        Array.from({ length: 8 }, (_, i) => line((x + 1) / 2, i / 7)),
        0.126,
      );
  }
  g.tube(
    m.cap,
    [
      [-w * 0.55, y + rise + 0.44, 0],
      [-w * 0.485, y + rise + 0.09, 0],
      [w * 0.485, y + rise + 0.09, 0],
      [w * 0.55, y + rise + 0.44, 0],
    ],
    0.155,
    9,
  );
}
function inn(g, m, name, w, d, H, lamps) {
  const W = w / 2,
    D = d / 2;
  for (const side of sides) {
    for (let j = 0; j <= 4; j++) {
      const x = (j / 4 - 0.5) * w;
      if (abs(x) < 1.9) continue;
      g.pillar(m.lacquer, x, H * 0.5, side * D, 0.15, 0.131, H);
      g.pillar(m.stoneRail, x, 0.19, side * D, 0.245, 0.203, 0.42);
      for (const dir of sides) {
        g.box(m.timber, x + dir * 0.24, H - 0.44, side * D, 0.82, 0.13, 0.15, dir * 0.72);
      }
    }
    g.box(m.timber, 0, H - 0.14, side * D, w + 0.8, 0.31, 0.29);
    g.box(m.timber, side * W, H - 0.14, 0, 0.28, 0.26, d + 0.65);
    g.box(m.timber, side * W, 0.55, 0, 0.43, 0.095, d - 0.3);
    g.box(m.lacquer, side * W, 0.24, 0, 0.24, 0.52, d - 0.4);
    g.box(m.timber, side * W, 1.04, 0, 0.14, 0.14, d);
    g.box(m.frame, side * W, H - 0.5, 0, 0.26, 0.39, d);
    for (let j = 0; j < d; j += 1.24)
      g.pillar(m.lacquer, side * W, 0.78, j - D, 0.049, 0.049, 0.52, 6);
    g.tube(
      m.iron,
      [
        [side * (W - 0.54), H - 0.1, D + 0.26],
        [side * (W - 0.54), H - 0.48, D + 0.26],
      ],
      0.022,
    );
    const x = side * (W - 0.54),
      z = D + 0.26;
    g.oval(lamps, x, H - 0.77, z, 0.246, 0.34, 0.246);
    for (const dir of sides) g.pillar(m.brass, x, H - 0.77 + 0.317 * dir, z, 0.144, 0.144, 0.071);
    g.pillar(m.lacquer, x, H - 1.23, z, 0.028, 0.068, 0.29);
  }
  if (w > 10) {
    for (const s of sides) {
      g.box(m.plaster, s * (W - 1), H * 0.46, 0, 2, H * 0.92, d);
      g.box(m.glass, s * (W - 1), 1.91, D + 0.05, 1.65, 1.4, 0.09);
      for (let i = 0; i < 6; i++) {
        g.box(m.frame, s * (W - 0.23 - 0.31 * i), 1.91, D + 0.12, 0.05, 1.52, 0.07);
      }
    }
  }
  roof(g, m, w + 1.84, d + 2.5, H + 0.03, 1.73);
  plaque(g, m, name, 0, H - 0.42, D + 0.22, Math.min(4.6, w * 0.49), 0.79);
}

function terrace(g, m, p, w, d, depth = 3) {
  g.at(p.x, p.y, p.z, 0, () => {
    g.box(m.base, 0, -depth / 2 - 0.18, 0, w, depth, d);
    if (w > 26) {
      const n = Math.round(w / 1.8),
        t = Math.round(d / 1.25);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < t; j++)
          g.box(
            m.paving[(i + 3 * j + Math.floor((j * i) / 17)) % 4],
            ((i + 0.5) / n - 0.5) * w,
            -0.124,
            ((j + 0.5) / t - 0.5) * d,
            w / n - 0.016,
            0.19,
            d / t - 0.018,
          );
      return;
    }
    for (let i = -5; i <= 5; i++)
      g.box(m.paving[(Math.abs(i) + 1) % 3], (i * w) / 11, -0.124, 0, w / 11 - 0.021, 0.19, d);
  });
}

export function architecture(g, m, lights) {
  const rand = seedRandom(1663);

  const fork = (p) =>
    ['street', 'court', 'top', 'bridge'].includes(p.zone) ||
    [
      'village',
      'ent',
      'dream',
      'station',
      'lower',
      'junction',
      'tower',
      'summit',
      'jade',
      'gate3',
      'west',
    ].some((id) => Math.hypot(p.x - positions[id].x, p.z - positions[id].z) < 12);
  for (const { zone, path } of sections) {
    if (zone === 'cable') continue;
    const sea = zone === 'west' && path.some((p) => p.id === 'plank');
    let k = 0,
      depth = 0;
    const title = path[0].label;
    for (let i = 1; i < path.length; i++) {
      const p = path[i - 1],
        q = path[i],
        a = place(p, -p.w),
        b = place(p, p.w);
      const at = (f, h) => [f[0], h, f[2]];
      const c = place(q, q.w),
        d = place(q, -q.w);
      const mat = m.paving[i % 4];
      const h = (p.y + q.y) * 0.5,
        h2 = i === path.length - 1 ? q.y : (q.y + path[i + 1].y) * 0.5;
      if (zone === 'court' && p.z > 90 && p.z < 97) {
        g.box(mat, p.x, h - 1.7, (p.z + q.z) * 0.5, 13, 3.4, abs(q.z - p.z) + 0.018);
        g.box(m.base, p.x, h - 0.068, p.z, 13, 0.125, 0.021);
        continue;
      }
      if (zone === 'street') {
        const strips = [-5.2, -3.32, -2.48, -1.46, -0.61, 0.67, 1.45, 2.29, 2.52];
        for (let j = 1; j < strips.length; j++) {
          const lo = strips[j - 1] + 0.011,
            hi = strips[j] - 0.011;
          const coat = j === strips.length - 1 || j === 2 ? m.base : m.paving[(i + j) % 4];
          g.quad(
            coat,
            at(place(p, lo), h + 0.021),
            at(place(p, hi), h + 0.021),
            at(place(q, hi), h + 0.021),
            at(place(q, lo), h + 0.021),
            1,
            0.51,
          );
        }
        g.quad(
          m.base,
          at(place(p, -5.23), h - 0.001),
          at(a, h - 0.001),
          at(d, h - 0.001),
          at(place(q, -5.23), h - 0.001),
          1,
          0.43,
        );
      }
      g.quad(mat, at(a, h), at(b, h), at(c, h), at(d, h), p.w, 0.68);
      if (abs(h2 - h) > 0.003) g.quad(m.base, at(d, h), at(c, h), at(c, h2), at(d, h2), 1, 0.17);
      for (const [u, v] of [
        [b, c],
        [d, a],
      ])
        g.quad(m.base, at(u, h), at(v, h), at(v, v[1] - 0.69), at(u, u[1] - 0.69), 0.56, 0.55);
      if (sea)
        g.quad(m.base, at(a, p.y - 0.69), at(d, q.y - 0.69), at(c, q.y - 0.69), at(b, p.y - 0.69));
    }
    g.flush(title + ' · 路面');
    for (let i = 1; i < path.length; i++) {
      const p = path[i];
      if (p.s - depth > 5.5 && sea) {
        depth = p.s;
        for (const side of sides)
          g.tube(
            m.base,
            [place(p, side * (p.w - 0.28), -0.49), place(p, side * (p.w - 0.28), -13)],
            0.184,
            6,
          );
        if (sea) g.tube(m.timber, [place(p, -1, -0.64), place(p, -1, -3.61)], 0.21, 6);
      }
      if (p.s - path[k].s < (sea ? 3.1 : 4.9) && i !== path.length - 1 && !p.id) continue;
      const from = k,
        q = path[k];
      k = i;
      if (fork(p) || fork(q)) continue;
      if (Math.abs(Math.sin(p.angle - q.angle)) > 0.204) continue;
      for (const side of sides) {
        const x = p.w - 0.107;
        const rail = zone === 'east' ? m.stoneRail : sea ? m.frame : m.timber;
        // Terminate the inner railing on the two sides of the cave stairs.
        const opening = side < 0 && sea && (p.id === 'cave' || q.id === 'cave');
        if (opening) {
          const left = q.id === 'cave' ? path[from + 3] : q;
          const right = p.id === 'cave' ? path[i - 4] : p;
          for (const point of q.id === 'cave' ? [left, right] : [right]) {
            const [X, Y, Z] = place(point, -x);
            g.pillar(rail, X, Y + 0.506, Z, 0.079, 0.063, 1.17, 6);
            g.pillar(m.base, X, Y + 0.087, Z, 0.113, 0.109, 0.189, 6);
          }
          for (const y of [0.31, 0.54 + rand() * 0.23, 1.07])
            g.tube(rail, [place(left, -x, y), place(right, -x, y)], y > 0.9 ? 0.056 : 0.035, 5);
          continue;
        }
        const [X, Y, Z] = place(p, side * x);
        g.pillar(rail, X, Y + 0.506, Z, 0.079, 0.063, 1.17, 6);
        g.pillar(m.base, X, Y + 0.087, Z, 0.113, 0.109, 0.189, 6);
        for (const y of [0.31, 1.07])
          g.tube(rail, [place(q, side * x, y), place(p, side * x, y)], y > 0.6 ? 0.056 : 0.035, 5);
        if (sea) {
          const mid = path[(i + from) >> 1];
          g.tube(
            rail,
            [
              place(q, side * x, 0.54),
              place(mid, side * x, 0.44 + 0.42 * rand()),
              place(p, side * x, 0.73),
            ],
            0.032,
            4,
          );
          g.tube(rail, [place(mid, side * x, 0.44), place(mid, side * x, 1.08)], 0.035, 4);
        }
      }
      if (p.id && p.s > 18 && path.at(-1).s - p.s > 12) {
        const post = p.id === 'cave' ? path[i + 12] : p;
        const [x, y, z] = place(post, post.w + 0.07);
        g.at(x, y, z, post.angle + PI, () => {
          g.box(m.frame, 0, 0.77, 0, 0.147, 1.7, 0.14);
          plaque(g, m, p.label, 0, 1.51, 0, 1.61, 0.47);
          g.box(m.cap, 0, 1.821, 0, 1.89, 0.105, 0.35);
        });
      }
    }
    g.flush(title + ' · 仿枝栏杆与里程牌');
  }

  function house(name, x, y, z, angle, w, d, H, secondary = false) {
    g.at(x, y, z, angle, () => {
      g.box(m.base, 0, -1.82, 0, w + 2.6, 4, d + 1.6);
      g.box(m.plaster, 0, H * 0.5, 0, w, H, d);
      let n = Math.max(3, Math.floor(w / 2.9) | 1);
      for (let i = 0; i < n; i++) {
        const X = ((i + 0.5) / n - 0.5) * w;
        g.box(m.timber, X, H * 0.47, d * 0.5 + 0.04, w / n - 0.26, H * 0.84, 0.14);
        g.box(m.glass, X, H * 0.51, d * 0.5 + 0.13, w / n - 0.53, H * 0.43, 0.045);
        for (let j = 1; j < 9; j++)
          g.box(
            m.lacquer,
            X + (j / 9 - 0.5) * (w / n - 0.53),
            H * 0.51,
            d * 0.5 + 0.16,
            0.043,
            H * 0.46,
            0.04,
          );
        for (let j = 0; j < 6; j++)
          g.box(m.frame, X, H * (0.29 + j * 0.089), d * 0.5 + 0.17, w / n - 0.56, 0.044, 0.04);
      }
      for (let i = 0; i <= n; i++) {
        const X = (i / n - 0.5) * w;
        g.pillar(m.lacquer, X, H * 0.5, d * 0.5 + 0.76, 0.145, 0.139, H);
        g.pillar(m.stoneRail, X, 0.28, d * 0.5 + 0.76, 0.252, 0.24, 0.31);
      }
      g.box(m.timber, 0, H - 0.13, d * 0.5 + 0.76, w + 0.61, 0.33, 0.47);
      roof(g, m, w + 2.9, d + 3.71, H, secondary ? 2.74 : 1.74);
      if (secondary) {
        g.box(m.frame, 0, H + 1.31, 0, w - 4, 2.85, d - 3);
        for (const s of sides) g.box(m.lacquer, 0, H + 2.41, s * (d - 3) * 0.5, w - 3, 0.61, 0.31);
        roof(g, m, w + 1, d + 1.8, H + 2.61, 3.66);
      }
      if (name) plaque(g, m, name, 0, H - 0.56, d * 0.5 + 1.14, 4.11, 1.03);
    });
  }

  const coat = (orig, name, color) => {
    const mat = orig.clone();
    mat.name = name;
    mat.color.set(color);
    return mat;
  };
  const ink = coat(m.timber, '乌木', 0x302728),
    tea = coat(m.lacquer, '暗朱', 0x761d18),
    crown = coat(m.brass, '鎏金檐饰', 0xe9ae5d),
    tile = coat(m.tile, '筒瓦', 0x393a36),
    vermilion = coat(m.plaster, '红土墙', 0xb44b32),
    green = coat(m.cap, '孔雀釉', 0x358c89),
    red = coat(m.lacquer, '红灯罩', 0xd22914);

  function mark(x, y, z, w, text, angle = 0, material = m.stoneRail) {
    g.at(x, y, z, angle, () => {
      for (const d of sides) {
        g.box(material, (d * w) / 2, 2.1, 0, 0.46, 5.8, 0.45);
        g.box(m.base, (d * w) / 2, 0.41, 0, 0.95, 1.23, 0.87);
        g.pillar(m.cap, (d * w) / 2, 5.37, 0, 0.42, 0.01, 0.74, 4);
      }
      g.box(material, 0, 3.93, 0, w + 1.45, 1.2, 0.37);
      for (const d of sides) {
        g.box(m.cap, 0, 3.94 + d * 0.55, 0, w + 1.69, 0.11, 0.62);
        g.at(0, 0, 0, d === 1 ? 0 : PI, () =>
          g.panel(m.lettering(text), 0, 3.94, 0.2, Math.min(w - 0.6, text.length * 0.98), 0.89),
        );
      }
    });
  }
  // Nine independent barrel vaults, intrados, dressing stones, upright parapets.
  g.at(...bridgeLocal(505, -133, -1300), spanYaw + PI / 2, () => {
    const span = 112 / 9,
      r = 5.43;
    for (let j = 0; j <= 9; j++) {
      const x = (j - 4.5) * span;
      g.box(m.base, x, abs(x) > 54 ? -7.48 : -7.17, 0, span - 2 * r, 14, 7.8);
      for (const d of sides) {
        g.pillar(m.base, x, -7.12, d * 3.67, 1.51, 0.85, 7.3, 6);
        g.pillar(m.edge, x, -3.38, d * 3.67, 0.867, 0.01, 0.39, 6);
      }
    }
    for (let j = -4; j <= 4; j++) {
      const pt = (a, t, d) => [j * span + r * t * cos(a), -6.96 + r * t * sin(a), d];
      g.sheet(m.base, 32, 8, (u, v) => pt(PI * u, 1, 7.8 * (v - 0.5)), 12, 5);
      for (const d of sides) {
        const z = 3.9 * d;
        g.sheet(
          m.base,
          32,
          5,
          (u, v) => {
            const [X, Y] = pt(PI * u, 1, z);
            return [X, Y * (1 - v) - v * 0.11, z];
          },
          5,
          2.8,
        );
        for (let k = 0; k < 23; k++) {
          const a = (k * PI) / 23 + 0.003,
            b = ((k + 1) * PI) / 23 - 0.003;
          g.quad(
            m.paving[k % 4],
            pt(a, 1, z * 1.01),
            pt(b, 1, z * 1.01),
            pt(b, 1.12, z * 1.01),
            pt(a, 1.12, z * 1.01),
          );
        }
      }
    }
    for (const s of sides) {
      g.box(m.base, 65 * s, -8.31, 0, 19, 12.21, 7.81);
      for (let i = 0; i < 9; i++)
        g.box(m.base, (57 + i * 2) * s, -2.374 - i * 0.289, 0, 2.05, 3.1, 7.78);
    }
    for (let j = -41; j < 42; j++) {
      const x = 1.8 * j,
        y = -Math.min(2, 0.141 * Math.max(0, abs(x) - 54));
      for (const d of sides) {
        const z = d * 3.86;
        g.box(m.base, x, y + 0.373, z, 1.79, 0.8, 0.21);
        g.box(m.stoneRail, x, y + 0.81, z, 1.81, 0.148, 0.28);
        g.box(m.stoneRail, x - 0.86, y + 0.51, z, 0.18, 1.04, 0.21);
        g.oval(m.stoneRail, x - 0.86, y + 1.06, z, 0.16, 0.16, 0.16, 0, 8, 5);
      }
    }
  });
  for (const s of sides)
    g.at(...bridgeLocal(505, -135, -1300 + s * 74), spanYaw, () => {
      for (const d of sides) {
        g.box(m.base, d * 2.33, 2.65, 0, 0.45, 6.16, 0.51);
        g.box(m.base, d * 2.33, 0.86, 0, 0.77, 1.94, 0.96);
        g.box(m.paving[3], d * 2.33, 1.89, 0, 0.84, 0.21, 1);
        g.at(0, 0, 0, d === 1 ? 0 : PI, () =>
          g.panel(m.lettering('橋封登', 'gold'), 0, 4.31, 0.253, 3.14, 0.62),
        );
      }
      g.box(m.base, 0, 4.31, 0, 4.32, 1.44, 0.47);
      g.box(m.paving[3], 0, 5.06, 0, 5.33, 0.19, 0.75);
      for (let k = -1; k <= 1; k++) {
        const X = 1.71 * k,
          H = k === 0 ? 7.2 : 6.14;
        if (k === 0) g.box(m.base, X, 5.81, 0, 1.66, 1.61, 0.54);
        for (const d of sides) {
          const x = X + d * 0.58;
          g.box(m.base, x, (H + 5.6) * 0.5, 0, 0.286, H - 4.51, 0.4);
          for (let i = 0; i < 3; i++)
            g.box(m.paving[3], x, H - 0.56 + i * 0.145, 0, 0.35 + 0.05 * i, 0.123, 0.64 + 0.26 * i);
        }
        g.sheet(m.base, 16, 5, (u, v) => [
          X + 1.83 * (u - 0.5),
          H + 0.24 * (2 * u - 1) ** 4,
          1.64 * (0.5 - v),
        ]);
        g.box(m.base, X, H - 0.18, 0, 1.68, 0.31, 1.45);
      }
    });
  mark(1250, -134, -951, 5.68, '天下第一名山', 2.26);
  g.flush('登封桥 · 九孔联拱与两端石坊');
  // Single span between the cave trail and the ridge junction.
  g.at(536.32, 149, -92.13, 0, () => {
    const surface = (u, d, r = 4.22) => [r * cos(PI * u), -5.1 + r * sin(PI * u), d];
    g.sheet(m.base, 28, 6, (u, v) => surface(u, 4.21 * (v - 0.5)), 7, 3);
    for (const d of sides) {
      g.box(m.base, d * 5.39, -3.54, 0, 2.39, 5.52, 4.19);
      g.sheet(
        m.weathered,
        28,
        5,
        (u, v) => {
          const [X, Y] = surface(u, d * 2.12);
          return [X, Y * (1 - v) - v * 0.44, d * 2.12];
        },
        4,
        1.77,
      );
      for (let j = 0; j < 21; j++) {
        const a = (j + 0.018) / 21,
          b = (j + 0.982) / 21,
          z = d * 2.156;
        g.quad(
          m.paving[j % 4],
          surface(a, z),
          surface(b, z),
          surface(b, z, 4.49),
          surface(a, z, 4.49),
        );
      }
      for (let i = -4; i <= 4; i++) {
        const x = i * 1.2,
          z = d * 1.94;
        g.box(m.stoneRail, x, 0.42, z, 0.18, 1.24, 0.21);
        g.oval(m.base, x, 1.11, z, 0.15, 0.16, 0.15, 0, 6, 5);
        if (i < 4) {
          g.box(m.base, x + 0.6, 0.85, z, 1.2, 0.16, 0.21);
          g.box(m.base, x + 0.6, 0.23, z, 1.2, 0.33, 0.17);
        }
      }
    }
  });
  g.flush('梦真桥 · 券石与望柱');
  function pavilion(id, name, k = 1, across = false) {
    const p = positions[id],
      angle = p.angle - PI * 0.5;
    g.at(
      ...place(p, across ? 0 : 5.96),
      angle,
      () => {
        g.box(m.base, 0, -4.7, 0, 7.6, 9.28, 6.3);
        g.box(m.paving[2], 0, -0.11, 0, 7.7, 0.18, 6.5);
        inn(g, m, name, 6.37, 4.27, 3.41, lights);
        if (k > 1) {
          g.box(m.plaster, 0, 5.11, 0, 5.31, 1.8, 3.66);
          roof(g, m, 7, 5.1, 6, 1.6);
        }
      },
      k,
    );
  }
  for (let n = 1; n <= 13; n++) {
    const p = positions['stop' + n];
    pavilion(p.id, n === 1 ? '霞客古道' : p.label, 0.71 + n * 0.006);
  }
  pavilion('wang', '望仙樓', 1.6, true);
  for (const id of ['lower', 'upper']) {
    const p = positions[id];
    g.at(...place(p), 0, () => {
      g.box(m.base, 0, -1.13, 0, 18, 2.14, 13);
      for (const d of sides)
        for (const s of sides) g.pillar(m.iron, d * 7.8, 3.25, s * 5.4, 0.26, 0.19, 6.79);
      for (const d of sides) g.box(m.frame, 0, 6.39, d * 5.41, 16.7, 0.49, 0.42);
      roof(g, m, 19.8, 14.64, 6.61, 2.62);
      for (const d of sides)
        g.at(0, 0, 0, d > 0 ? 0 : PI, () => plaque(g, m, '齊雲索道', 0, 5.97, 5.77, 4.25, 1.14));
    });
  }
  mark(444, 145, -136, 4.92, '洞天福地', PI / 2, m.rock);
  pavilion('gate2', '財神殿', 1.32, true);
  pavilion('gate3', '三天門', 1.31, true);
  for (const [id, name] of [
    ['yuxiu', '毓秀亭'],
    ['wind', '風虎關'],
    ['chang', '長生樓'],
    ['cloud', '雲龍關'],
    ['ziyun', '紫雲關'],
    ['yue', '悅華臺'],
    ['view', '逢源臺'],
    ['seat', '坐忘臺'],
  ])
    pavilion(id, name, 0.94);
  g.flush('九里十三亭 · 望仙楼与各亭台');
  // Whitewashed timber dwellings. Tiered firewalls step above both gable ends.
  const plaster = [0xf2eedd, 0xdedfcf, 0xf6f4e8, 0xe5ddd2].map((c) => coat(m.plaster, '石灰粉墙', c));
  function dwelling(x, y, z, angle, w, d, floors, title) {
    const H = floors * 3.18,
      W = w * 0.5,
      D = d * 0.5;
    const paint = plaster[Math.floor(rand() * 4)];
    g.at(x, y, z, angle, () => {
      g.box(m.base, 0, -4.64, 0, w + 0.48, 9.5, d + 0.41);
      g.box(paint, 0, H * 0.5, 0, w, H, d);
      g.box(m.base, 0, 0.35, 0, w + 0.11, 0.68, d + 0.09);
      for (const dir of sides) {
        for (let j = 0; j < 5; j++) {
          const level = H + 0.97 + (2 - abs(j - 2)) * 0.82;
          const Z = (j - 2) * (d + 0.68) * 0.2;
          g.box(paint, W * dir, level * 0.5 - 0.08, Z, 0.31, level, d * 0.2 + 0.19);
          g.box(tile, W * dir, level + 0.02, Z, 0.54, 0.21, d * 0.2 + 0.48);
          g.box(m.cap, W * dir, level + 0.16, Z, 0.346, 0.112, d * 0.2 + 0.5);
          g.box(m.frame, W * dir, level - 0.12, Z, 0.45, 0.12, d * 0.2 + 0.42);
          for (const k of sides)
            g.box(tile, W * dir, level + 0.178, Z + k * (d * 0.1 + 0.22), 0.51, 0.29, 0.24);
        }
        g.sheet(
          tile,
          8,
          4,
          (u, v) => [(u - 0.5) * w, H + 2.08 * (1 - v), v * (D + 0.49) * dir],
          w,
          D,
        );
        for (let i = 0; i < w / 0.26; i++)
          g.tube(
            m.cap,
            [
              [-W + i * 0.26, H + 2.09, 0],
              [-W + i * 0.26, H, (D + 0.46) * dir],
            ],
            0.048,
            5,
          );
        g.box(m.frame, 0, H - 0.07, (D + 0.16) * dir, w, 0.19, 0.48);
        if (dir === 1)
          for (const side of sides) {
            g.box(m.frame, side * (W - 0.26), H * 0.5, D + 0.19, 0.114, H, 0.173);
            g.box(m.cap, side * (W - 0.26), 0.37, D + 0.19, 0.23, 0.74, 0.23);
          }
        for (let j = 0; j < floors; j++) {
          const n = Math.max(3, Math.floor(w / 2.8)),
            ww = w / n;
          for (let i = 0; i < n; i++) {
            const X = ((i + 0.5) / n - 0.5) * w,
              Y = 1.69 + j * 3.18,
              Z = dir * D;
            const shop = !j && dir === 1,
              door = shop && i === Math.floor(n / 2);
            const a = shop ? ww * 0.9 : ww * 0.67,
              b = shop ? 2.36 : 1.52;
            g.box(m.frame, X, Y - (door ? 0.24 : 0), Z, a, b, 0.19);
            g.box(
              door ? ink : m.glass,
              X,
              Y - (door ? 0.24 : 0),
              Z + dir * 0.113,
              a - 0.16,
              b - 0.24,
              0.14,
            );
            if (door) {
              for (const sign of sides) {
                const x = X + sign * a * 0.239;
                g.box(m.timber, x, 1.41, Z + 0.219, a * 0.455, 2.31, 0.118);
                g.box(m.frame, x, 1.46, Z + 0.285, a * 0.383, 2.09, 0.049);
                for (const h of [0.61, 1.37, 2.13]) {
                  g.box(m.timber, x, h, Z + 0.328, a * 0.307, 0.538, 0.047);
                  g.box(ink, x, h, Z + 0.359, a * 0.236, 0.426, 0.026);
                }
                g.oval(m.brass, X + sign * 0.114, 1.36, Z + 0.393, 0.06, 0.113, 0.066, 0, 6, 5);
              }
              g.box(m.base, X, 0.112, Z + 0.414, a + 0.16, 0.19, 0.732);
            }
            if (!door)
              for (let k = -2; k <= 2; k++)
                g.box(m.timber, X + k * a * 0.161, Y, Z + dir * 0.202, 0.048, b, 0.06);
            g.box(m.frame, X, Y + b * 0.5 + 0.11, Z, a + 0.33, 0.15, 0.58);
            if (!door) g.box(m.timber, X, Y + 0.33, Z + dir * 0.156, a, 0.063, 0.18);
            g.box(m.frame, X, Y - b * 0.5 - 0.049, Z, a + 0.11, 0.13, 0.41);
          }
        }
      }
      if (title) {
        for (const s of sides) {
          g.pillar(m.frame, s * (W - 0.42), 1.71, D + 1.14, 0.126, 0.109, 3.48, 7);
          g.oval(lights, s * (W - 1.21), 2.54, D + 1.19, 0.26, 0.34, 0.26);
          g.pillar(red, s * (W - 1.21), 2.08, D + 1.19, 0.035, 0.087, 0.34, 7);
        }
        g.box(tile, 0, 3.53, D + 0.66, w + 0.38, 0.181, 2.02);
        plaque(g, m, title, 0, 3.06, D + 1.54, Math.min(title.length * 1.14, 4.25), 0.71);
      }
    });
  }
  let previous = street.path[0];
  for (const p of street.path) {
    if (p.s - previous.s < 2.24) continue;
    const q = previous;
    previous = p;
    if (p.s < 11 || street.path.at(-1).s - p.s < 9) continue;
    const d = 2.391,
      [x, y, z] = place(p, d);
    g.pillar(m.base, x, y + 0.51, z, 0.107, 0.083, 1.04, 6);
    g.pillar(m.stoneRail, x, y + 0.11, z, 0.149, 0.131, 0.29, 6);
    g.oval(m.stoneRail, x, y + 1.04, z, 0.136, 0.137, 0.139, 0, 7, 5);
    for (const h of [0.16, 0.91]) g.tube(m.base, [place(q, d, h), place(p, d, h)], 0.072, 7);
    for (let i = 0; i <= 4; i++) {
      const a = i / 5,
        X = x * a + (1 - a) * (q.x + d * q.nx),
        Z = z * a + (1 - a) * (q.z + d * q.nz);
      g.pillar(m.stoneRail, X, (1 - a) * q.y + a * y + 0.54, Z, 0.054, 0.05, 0.77, 5);
    }
    g.quad(
      m.base,
      place(q, d, -0.09),
      place(p, d, -0.09),
      place(p, d, -2.52),
      place(q, d, -2.52),
      1.35,
      1.27,
    );
  }
  g.flush('月华街 · 石栏和望柱');
  const names = [
    '天官府',
    '齊雲客舍',
    '徽墨',
    '茶寮',
    '榔梅苑',
    '問道',
    '白岳',
    '山居',
    '望江',
    '月華村',
    '東陽道院',
  ];
  let end = 8,
    count = 0;
  for (const p of street.path) {
    if (p.s < end || p.s > street.path.at(-1).s - 8 || abs(p.x + 156) < 41) continue;
    const w = 9.26 + rand() * 6.7,
      d = 8.7 + rand() * 4;
    const [x, y, z] = place(p, -(d / 2 + 4.81 + rand() * 0.82), -0.015);
    dwelling(
      x,
      y,
      z,
      p.angle,
      w,
      d,
      count % 4 === 0 ? 3 : count % 6 === 1 ? 1 : 2,
      count % 2 === 0 ? names[(count / 2) % names.length] : null,
    );
    if (count % 3 !== 0) {
      const [X, Y, Z] = place(p, -(d + 10.6), 3.2);
      dwelling(X, Y, Z, p.angle + 0.07 * rand(), w * 0.96, 8.33, 2);
    }
    end = p.s + w + 2.94 + rand() * 2.17;
    count++;
  }
  for (const s of sides)
    for (let j = 0; j < 10; j++) {
      const x = 505 + s * (18 + 14 * j);
      dwelling(
        ...bridgeLocal(x, -135, -1396 + rand() * 3),
        spanYaw + 0.06,
        12,
        9,
        j % 3 === 2 ? 3 : 2,
        j === 0 ? '岩前' : null,
      );
    }
  g.flush('月华天街 · 叠落马头墙与徽派铺面');

  const jade = coat(tile, '绿釉瓦', 0x385441),
    band = coat(m.cap, '滴水', 0x49705e);
  const glazed = { ...m, tile: jade, cap: band };
  function censer() {
    for (const d of sides)
      for (const f of sides) g.pillar(m.iron, d * 0.62, 0.46, f * 0.37, 0.087, 0.068, 0.92);
    g.box(m.iron, 0, 0.93, 0, 1.71, 0.51, 1.08);
    g.box(m.brass, 0, 1.21, 0, 1.94, 0.077, 1.16);
    for (const d of sides)
      for (const f of sides) g.pillar(m.iron, d * 0.75, 1.67, f * 0.4, 0.056, 0.056, 0.92);
    g.box(m.iron, 0, 2.16, 0, 1.96, 0.21, 1.23);
    for (let j = 0; j < 4; j++)
      g.pillar(m.iron, 0, 2.37 + j * 0.191, 0, 1.01 - 0.18 * j, 0.26, 0.28, 4);
    g.pillar(m.brass, 0, 3.23, 0, 0.14, 0.012, 0.65);
  }
  terrace(g, m, { x: -156, y: 165, z: 83.74 }, 54, 15.1, 7);
  terrace(g, m, { x: -156, y: 166.7, z: 114 }, 55, 36, 6);
  g.at(-156, 166.7, 104, PI, () => {
    for (const d of sides) {
      g.box(m.base, d * 16.62, -1, 10.38, 20.21, 1.98, 5.21);
      for (let k = 0; k < 12; k++) {
        const X = d * (7.24 + 1.59 * k);
        g.box(m.weathered, X, 0.31, 12.87, 0.15, 0.71, 0.16);
        g.box(m.stoneRail, X, 0.69, 12.87, 0.19, 0.18, 0.21);
      }
      for (const h of [0.21, 0.51]) g.box(m.base, d * 16.11, h, 12.87, 18.42, 0.099, 0.136);
      for (const j of [0, 1]) {
        const X = d * (21.1 + j * 2.11);
        g.pillar(m.base, X, 0.31, 6.69, 0.62, 0.53, 0.65, 8);
        g.box(m.weathered, X, 1.64, 6.69, 0.93, 2.12, 0.41);
        g.box(m.cap, X, 2.77, 6.69, 1.26, 0.24, 0.62);
      }

      g.box(vermilion, d * 18.15, 2.52, 0, 11.91, 5.11, 7.91);
      g.at(d * 18.15, 0, 0, 0, () => roof(g, m, 12.71, 9.22, 5.03, 1.32));
      for (let k = 0; k < 4; k++) {
        const x = d * (15.3 + k * 2.1);
        g.box(ink, x, 2.02, 4.03, 1.56, 2.32, 0.18);
        for (let j = -3; j <= 3; j++) g.box(m.timber, x + 0.21 * j, 2.02, 4.15, 0.081, 2.32, 0.091);
        for (let j = -4; j <= 4; j++) g.box(tea, x, 2.02 + j * 0.25, 4.19, 1.58, 0.076, 0.09);
      }
      for (let i = 0; i < 5; i++) {
        const x = d * (3.1 + i * 2.18);
        for (const side of sides) {
          g.pillar(m.lacquer, x, 3.01, side * 4.16, 0.239, 0.203, 6.14);
          g.pillar(m.stoneRail, x, 0.24, side * 4.16, 0.327, 0.284, 0.51);
          for (let j = 0; j < 4; j++) {
            g.box(tea, x, 5.6 + j * 0.18, side * (4.21 + 0.11 * j), 0.46 + j * 0.34, 0.17, 0.55);
            g.box(m.timber, x, 5.68 + j * 0.18, side * 4.23, 0.29, 0.15, 1.36 + 0.29 * j);
          }
        }
        g.oval(lights, x, 4.01, 4.02, 0.32, 0.46, 0.315);
      }
      g.box(tea, d * 9.56, 2.5, 0, 6.34, 5.12, 7.96);
      g.box(tea, 0, 5.25, d * 4.18, 26, 0.51, 0.63);
      g.box(jade, 0, 5.68, d * 4.28, 27.1, 0.26, 0.68);
      g.box(m.frame, d * 12.2, 5.54, 0, 0.54, 0.57, 8.23);
      g.at(d * 11.6, 0, -11.3, 0, () => inn(g, m, '道院', 9.21, 5.21, 3.66, lights));
      for (let j = 0; j < 6; j++) {
        const x = d * (2.92 + j * 2.52),
          h = 4.3 + rand() * 1.21;
        g.pillar(m.brass, x, h * 0.5, 6.63, 0.035, 0.032, h, 6);
        const silk = [red, band, crown, green][j % 4];
        g.sheet(silk, 7, 13, (u, v) => [
          x + u * (0.42 + 0.5 * v) + 0.1 * cos(v * 10),
          h - 2.55 * v - 0.27 * u,
          6.63 + 0.23 * sin(u * 5 + v * 3),
        ]);
      }
    }
    roof(g, glazed, 27.7, 11.91, 6.29, 2.73);
    g.box(m.plaster, 0, 8.88, 0, 17.69, 3.91, 5.58);
    for (let j = -2; j <= 2; j++) g.box(m.lacquer, 4.28 * j, 9.16, 2.91, 0.46, 3.51, 0.37);
    g.box(m.timber, 0, 10.33, 2.87, 18.31, 0.29, 0.51);
    roof(g, glazed, 21, 8.19, 10.52, 2.19);
    g.pillar(m.brass, 0, 13.42, 0, 0.27, 0.025, 1.72);
    g.box(m.frame, 0, 9.15, 3.15, 1.13, 2.71, 0.091);
    g.panel(m.lettering('太素宮', 'plaque', true), 0, 9.15, 3.21, 1.06, 2.68);
    g.at(4.1, -1.7, 17.42, 0, censer, 1.14);
  });
  house('玄天殿', -156, 166.7, 133.21, PI, 24, 11, 5.2, true);
  g.flush('玄天太素宫 · 绿釉重檐、香炉与幡旗');
  g.at(-156, 202, -142, 0, () => {
    for (const x of sides)
      for (const z of sides) g.pillar(m.iron, x * 1.47, 1.99, z * 1.47, 0.11, 0.1, 4.43);
    g.box(m.base, 0, 0.12, 0, 4.21, 0.54, 4.23);
    for (const d of sides) {
      g.box(m.iron, 1.53 * d, 3.72, 0, 0.13, 0.19, 3.61);
      g.box(m.iron, 0, 3.72, 1.53 * d, 3.61, 0.19, 0.13);
      for (const e of sides)
        g.tube(
          m.iron,
          [
            [d * 1.49, 3.43, e * 1.49],
            [d * 2.49, 4.32, e * 2.49],
            [d * 2.73, 4.51, e * 2.73],
          ],
          0.082,
          7,
        );
    }
    g.box(m.iron, 0, 4.03, 0, 4.66, 0.38, 4.66);
    g.pillar(m.iron, 0, 5.33, 0, 3.49, 0.03, 2.46, 4);
    g.pillar(m.brass, 0, 6.66, 0, 0.16, 0.018, 1.08);
    g.at(0, 0.37, 0, 0, censer, 0.83);
  });
  g.flush('香炉峰 · 铁亭');
  terrace(g, m, { x: -801, z: 189, y: 111 }, 52, 14, 8.2);
  g.at(-801, 111, 182, 0, () => {
    const pink = coat(m.plaster, '丹墙', 0xbd5435);
    g.box(m.base, 0, -0.79, -3.52, 29.61, 1.63, 7.79);
    for (const sign of sides)
      for (let k = 0; k < 3; k++)
        g.box(m.weathered, sign * (14.92 + k * 0.19), -0.18 - k * 0.29, -3.36, 0.52, 0.42, 8.27);
    g.box(pink, 0, 4.7, -3.52, 28.1, 9.48, 7);
    g.box(m.base, 0, 1.86, 0.09, 28.6, 3.74, 0.31);
    g.box(pink, 0, 1.88, 0.32, 27.92, 3.4, 0.31);
    for (let j = -6; j <= 6; j++)
      for (let k = 0; k < 3; k++) {
        g.oval(ink, j * 2.02, 5.16 + 1.37 * k, 0.086, 0.2, 0.16, 0.076, 0, 8, 4);
      }
    for (const h of [0.21, 3.92, 4.37, 8.83]) g.box(m.base, 0, h, 0.37, 28.3, 0.22, 0.51);
    for (const d of sides) {
      g.box(m.stoneRail, d * 13.56, 4.41, 0.57, 0.41, 9.02, 0.36);
      g.box(m.stoneRail, d * 2.38, 2.02, 0.88, 0.66, 4.39, 0.41);
      g.box(ink, d * 1.93, 1.98, 0.94, 0.41, 4, 0.36);
      g.box(tea, 0.78 * d, 1.83, 0.8, 1.61, 3.67, 0.11);
      g.panel(
        m.lettering(d > 0 ? '玉虛清境' : '白岳仙宮', 'plaque', true),
        2.39 * d,
        2.03,
        1.091,
        0.53,
        3.66,
      );
      g.box(m.frame, d * 1.92, 5.5, 0.51, 0.26, 2.11, 1.01);
    }
    for (let i = -3; i <= 3; i++)
      for (let j = 0; j < 4; j++)
        g.box(m.base, i * 0.79, 4.22 + 0.253 * j, 1.13, 0.34 + 0.18 * j, 0.17, 0.37 + 0.2 * j);
    g.box(m.stoneRail, 0, 6.01, 0.54, 4.28, 1.83, 0.51);
    roof(g, m, 6.65, 3.21, 6.98, 0.87);
    plaque(g, m, '玉虛宮', 0, 5.86, 1.12, 3.76, 1.38);
    g.at(0, 0, -3.53, 0, () => roof(g, m, 29.63, 9.51, 9.46, 1.33));
    g.at(-5.69, 0, 4.13, 0, censer);
    for (let i = -22; i <= 22; i++) {
      g.pillar(m.base, i * 1.05, 0.61, 13.64, 0.096, 0.092, 1.31, 6);
    }
    for (const h of [0.29, 0.98]) g.box(m.base, 0, h, 13.64, 46.61, 0.12, 0.114);
  });
  g.flush('玉虚宫 · 依岩朱墙');
  // Xiao Hutian's opening has two joined lobes, like the cross-section of a gourd.
  const b = positions.bottle;
  g.at(...place(b), b.angle - PI / 2, () => {
    for (const s of sides) {
      for (let i = 0; i < 39; i++) {
        const h = i * 0.16,
          r =
            h < 3.6
              ? Math.sqrt(Math.max(1.44, 4.3 - (h - 1.53) ** 2))
              : Math.sqrt(Math.max(0.07, 1.78 - (h - 4.24) ** 2));
        const w = 3.64 - (h > 5.6 ? 0 : r);
        g.box(m.weathered, s * (3.64 - w / 2), h, 0, w, 0.162, 1.31);
      }
      g.box(m.rock, s * 3.47, 3, 0, 0.59, 6.41, 1.77);
    }
    g.box(m.base, 0, 6.25, 0, 8.09, 0.241, 1.81);
    plaque(g, m, '小壺天', 0, 5.84, 0.74, 2.3, 0.56);
  });
  for (const [i, id] of ['camp', 'peak'].entries()) {
    const p = positions[id];
    if (i) terrace(g, m, p, 10, 9, 6);
    const [x, y, z] = place(p, 4.1);
    g.at(x, y, z, p.angle + PI, () => {
      g.box(m.rock, 0, 1.09, 0, 1.45, 2.44, 0.71);
      g.panel(m.lettering(i ? '白岳' : '方臘寨', 'rock', true), 0, 1.24, 0.366, 0.81, 1.99);
      g.box(m.base, 0, 0.244, 0, 2.13, 0.67, 1.18);
    });
    if (!i) {
      const local = seedRandom(1033);
      for (let j = 0; j < 57; j++) {
        const a = PI * (0.18 + j * 0.011),
          x = p.x + cos(a) * 22,
          z = p.z - sin(a) * 21;
        const n = 1 + Math.floor(local() * 4);
        for (let k = 0; k < n; k++)
          g.at(x, 264 + k * 0.43, z, a, () =>
            g.box(k % 2 ? m.base : m.weathered, 0, 0, 0, 1.12, 0.46, 1.01),
          );
      }
      for (const s of sides) {
        for (let j = 0; j < 14; j++) {
          const x = -1127 + 1.41 * j,
            z = 198.2 + s * 4.7;
          g.box(m.weathered, x, 264.8, z, 1.38, 1.77, 1.37);
          if (j % 4 !== 0) g.box(m.base, x, 265.78, z, 1.31, 0.32, 1.19);
        }
      }
      const end = -1107;
      for (let j = 0; j < 9; j++) g.box(m.base, end, 265.11, 193.7 + j * 1.1, 1.1, 1.4, 1.08);
      g.box(m.edge, -1153, 265.41, 220, 5.9, 1.01, 4.36);
      g.box(m.weathered, -1153, 265.82, 220, 4.81, 0.42, 3.91);
    }
  }
  g.flush('小壶天 · 葫芦门与界碑');
}
