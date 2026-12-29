import { CatmullRomCurve3, Vector3 } from 'three';

const { hypot } = Math;
const seg = (x, y, z, id, label) => ({ x, y, z, grade: y, id, label });
function line(points, zone, w) {
  let s = 0;
  const stops = {},
    labels = [],
    at = {};
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(i + 1, points.length - 1)];
    if (i) s += hypot(a.x - p.x, a.z - p.z);
    const d = hypot(a.x - b.x, a.z - b.z);
    p.s = s;
    p.w = p.w ?? w;
    p.zone = zone;
    p.nx = (a.z - b.z) / d;
    p.nz = (b.x - a.x) / d;
    p.angle = Math.atan2(p.nx, p.nz);
    if (p.id) {
      stops[p.id] = i;
      labels.push([p.label, i]);
      at[p.id] = p;
    }
  });
  return { path: points, stops, labels, zone, at };
}
function sample(controls, zone, w) {
  const path = [],
    n = controls.length - 1,
    curve = new CatmullRomCurve3(controls.map(([x, , z]) => new Vector3(x, 0, z)));
  for (let i = 0; i < n; i++) {
    const [x, y, z] = controls[i],
      [X, Y, Z] = controls[i + 1];
    const L = hypot(x - X, z - Z),
      ease = Math.min(0.298, 11 / L),
      a = controls[i][3] && L > 14 ? ease : 0,
      b = controls[i + 1][3] && L > 14 ? ease : 0;
    const count = Math.ceil(Math.max(L / 0.76, Math.abs(y - Y) / (0.142 * (1 - a - b)))),
      steps = Math.round(Math.abs(Y - y) / 0.142);
    for (let j = 0; j < count; j++) {
      if (j === 0) {
        path.push(seg(...controls[i]));
        continue;
      }
      const t = j / count,
        p = curve.getPoint((i + t) / n);
      const r = Math.max(0, Math.min(1, (t - a) / (1 - a - b))),
        grade = y + (Y - y) * r,
        h = steps ? y + ((Y - y) * Math.round(r * steps)) / steps : y;
      path.push({ ...seg(p.x, h, p.z), grade });
    }
  }
  path.push(seg(...controls[n]));
  return line(path, zone, w);
}
export const place = (p, side = 0, dy = 0) => [p.x + side * p.nx, p.y + dy, p.z + side * p.nz];

// The bridge runs SE from its northern stone gateway. Work in its own
// orthogonal frame so vaults, railings and tread geometry meet at both ends.
export const spanYaw = 0.64;
export function bridgeLocal(x, y, z, ...labels) {
  const u = x - 505,
    v = z + 1300,
    c = Math.cos(spanYaw),
    s = Math.sin(spanYaw);
  return [1300 + c * u + s * v, y, -1150 - s * u + c * v, ...labels];
}
export const bridge = sample(
  [
    [505, -135, -1414, 'gate', '横江北岸'],
    [505, -135, -1374, 'stone', '登封桥北坊'],
    [505, -133, -1354],
    [505, -133, -1300, 'bridge', '登封桥'],
    [505, -133, -1246],
    [505, -135, -1226, 'south', '登封桥南坊'],
    [505, -135, -1200, 'junction', '岩前村'],
  ].map((p) => bridgeLocal(...p)),
  'bridge',
  4,
);
export const ascent = sample(
  [
    bridgeLocal(505, -135, -1200, 'village', '岩前村'),
    [1311, -135, -1000],
    [1250, -134, -951, 'first', '天下第一名山坊'],
    [1144, -132, -843],
    [1021, -128, -785, 'stop1', '霞客古道'],
    [947, -117, -742],
    [864, -109, -739, 'stop2', '松林'],
    [830, -97, -681],
    [897, -82, -630, 'stop3', '山麓'],
    [827, -66, -598],
    [734, -57, -631, 'stop4', '竹径'],
    [695, -51, -652],
    [606, -46, -661, 'stop5', '溪涧'],
    [538, -39, -640],
    [501, -30, -603, 'stop6', '古道石阶'],
    [561, -14, -575],
    [616, 0, -558, 'stop7', '云径'],
    [669, 18, -528],
    [740, 35, -510, 'stop8', '登高'],
    [705, 55, -455],
    [659, 71, -403],
    [605, 82, -377, 'stop9', '回望横江'],
    [698, 103, -345],
    [770, 118, -311, 'stop10', '山腰'],
    [736, 131, -272],
    [686, 144, -248, 'stop11', '临崖'],
    [718, 150, -207, 'stop12', '古亭'],
    [700, 155, -167, 'stop13', '望仙台'],
    [635, 155, -153, 'wang', '望仙楼'],
  ],
  'ascent',
  1.74,
);
export const east = sample(
  [
    [635, 155, -153, 'tower', '望仙楼'],
    [580, 155, -141],
    [544, 149, -93, 'dream', '梦真桥'],
    [490, 143, -110],
    [444, 145, -136, 'arch', '洞天坊'],
    [386, 148, -135, 'shou', '寿字岩'],
    [334, 148, -135],
    [287, 154, -128, 'gate1', '一天门'],
    [250, 156, -102],
    [218, 156, -96, 'cliff', '真仙洞府'],
    [181, 156, -96],
    [155, 161, -92, 'gate2', '二天门'],
    [133, 168, -65],
    [126, 171, -36, 'gate3', '三天门'],
  ],
  'east',
  2.09,
);
export const street = sample(
  [
    [126, 171, -36, 'villagegate', '三天门'],
    [112, 171, -18],
    [89, 170, 4, 'inn', '天官府'],
    [46, 169, 34],
    [0, 167, 57, 'plum', '榔梅苑'],
    [-53, 165, 71],
    [-104, 165, 77, 'incense', '香炉峰对景'],
    [-156, 165, 78, 'taisu', '玄天太素宫'],
    [-202, 165, 76],
    [-246, 164, 68, 'bazaar', '月华天街'],
    [-310, 160, 44],
    [-371, 157, -7, 'west', '东阳道院'],
  ],
  'street',
  2.5,
);
export const dales = sample(
  [
    [-371, 157, -7, 'startWest', '东阳道院'],
    [-430, 144, 17],
    [-460, 135, 65, 'bottle', '小壶天'],
    [-482, 124, 115],
    [-555, 119, 128, 'chang', '长生楼'],
    [-601, 123, 158],
    [-621, 130, 227, 'wind', '风虎关'],
    [-673, 128, 258],
    [-720, 119, 233],
    [-757, 111, 193, 'jade', '玉虚宫外'],
    [-801, 111, 193, 'yuxu', '玉虚宫'],
    [-835, 111, 193, 'westcourt', '紫霄崖'],
  ],
  'dales',
  1.87,
);
export const west = sample(
  [
    [-835, 111, 193, 'jadeend', '玉虚宫'],
    [-885, 104, 151],
    [-907, 100, 70, 'slit', '一线天'],
    [-903, 117, -24],
    [-855, 119, -95, 'yuxiu', '毓秀亭'],
    [-920, 121, -182],
    [-1004, 122, -122, 'cloud', '云龙关'],
    [-1022, 117, -34],
    [-1108, 109, 40, 'ziyun', '紫云关'],
    [-1093, 127, 86],
    [-1125, 142, 107],
    [-1151, 154, 109, 'cave', '方腊洞'],
    [-1209, 170, 142],
    [-1252, 186, 183, 'overhang', '悬空栈道'],
    [-1243, 201, 239],
    [-1215, 222, 282, 'ladder', '独耸梯'],
    [-1171, 242, 264],
    [-1172, 266, 208],
    [-1127, 266, 218, 'camp', '方腊寨'],
    [-1096, 262, 261],
    [-1050, 241, 236],
    [-1029, 216, 193, 'shoulder', '独耸峰'],
    [-999, 194, 232],
    [-1017, 171, 284],
    [-971, 148, 321],
    [-911, 131, 291],
    [-843, 111, 329, 'forest', '丹霞长廊'],
    [-706, 128, 344],
    [-641, 146, 316, 'plank', '悬崖栈道'],
    [-551, 168, 355],
    [-502, 182, 292],
    [-432, 196, 312, 'spine', '白岳岭'],
    [-395, 217, 250],
    [-307, 245, 216],
    [-269, 256, 272],
    [-203, 273, 239],
    [-158, 285, 217, 'peak', '最高峰'],
  ],
  'west',
  1.53,
);
export const ridge = sample(
  [
    [-158, 285, 217, 'summit', '最高峰'],
    [-81, 263, 242],
    [-30, 248, 211, 'yue', '悦华台'],
    [48, 228, 232],
    [107, 218, 186, 'view', '逢源台'],
    [148, 207, 122],
    [208, 201, 111, 'high', '凌虚道'],
    [261, 190, 36],
    [349, 183, 44, 'seat', '坐忘台'],
    [439, 168, 0],
    [504, 157, -32],
    [534, 152, -58],
    [544, 149, -93, 'return', '梦真桥'],
  ],
  'ridge',
  1.64,
);
export const bank = sample(
  [
    [505, -135, -1200, 'river', '岩前村'],
    [635, -135, -1166],
    [737, -136, -1129, 'wharf', '横江码头'],
    [925, -134, -1113],
    [1075, -132, -1054, 'station', '索道下站'],
  ].map((p) => bridgeLocal(...p)),
  'bank',
  2.43,
);
export const cable = (() => {
  const pts = [],
    origin = bank.path.at(-1);
  for (let i = 0; i <= 1530; i++) {
    const t = i / 1530,
      r = Math.min(1, Math.max(0, (t - 0.024) / 0.952));
    pts.push(
      seg(
        origin.x + (825 - origin.x) * t,
        -132 + 287 * r - 204 * r * (1 - r),
        origin.z + (-107 - origin.z) * t,
        i === 0 ? 'lower' : i === 1530 ? 'upper' : i === 742 ? 'air' : null,
        i === 0 ? '齐云索道下站' : i === 1530 ? '齐云索道上站' : i === 742 ? '索道凌空' : null,
      ),
    );
  }
  return line(pts, 'cable', 1.24);
})();

export const top = sample(
  [
    [825, 155, -107, 'terminal', '索道上站'],
    [779, 155, -104],
    [717, 155, -122],
    [665, 155, -140],
    [635, 155, -153, 'ent', '望仙楼'],
  ],
  'top',
  2.31,
);
export const court = sample(
  [
    [-156, 165, 78, 'palace', '太素宫前'],
    [-156, 165, 91],
    [-156, 166.7, 96],
    [-156, 166.7, 104, 'hall', '太素宫山门'],
    [-156, 166.7, 124, 'altar', '太素宫内院'],
  ],
  'court',
  2.02,
);
export const sections = [bridge, ascent, east, street, dales, west, ridge, bank, cable, top, court];
export const ride = (zone) => zone === 'cable';

export const positions = Object.assign({}, ...sections.map((s) => s.at));

// Short, plan-space segments shared by the DEM, vegetation and clearance queries.
const grid = new Map();
const key = (i, j) => i + j * 8192;
const tile = 24;
for (const { path, zone } of sections) {
  let a = path[0];
  for (let i = 1; i < path.length; i++) {
    const b = path[i];
    if (b.s - a.s < 4.8 && i < path.length - 1) continue;
    const dx = b.x - a.x,
      dz = b.z - a.z;
    const e = { a, b, dx, dz, zone, len: Math.hypot(dx, dz) };
    for (let u = Math.floor((a.x - 56) / tile); u <= Math.floor((a.x + 56) / tile); u++) {
      for (let v = Math.floor((a.z - 56) / tile); v <= Math.floor((a.z + 56) / tile); v++) {
        const id = key(u, v);
        if (!grid.has(id)) grid.set(id, []);
        grid.get(id).push(e);
      }
    }
    a = b;
  }
}
export function nearby(x, z, zone = null) {
  const segments = grid.get(key(Math.floor(x / tile), Math.floor(z / tile)));
  if (!segments) return null;
  let best = 49 * 49,
    selected,
    u;
  for (const edge of segments) {
    if (zone && edge.zone !== zone) continue;
    const { a, dx, dz, len } = edge;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (len * len)));
    const d = (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2;
    if (d >= best) continue;
    best = d;
    selected = edge;
    u = t;
  }
  if (!selected) return null;
  const { a, b, dx, dz, len } = selected;
  const mix = (k) => a[k] + u * (b[k] - a[k]);
  return {
    d: Math.sqrt(best),
    lateral: ((z - a.z) * dx - (x - a.x) * dz) / len,
    y: mix('grade'),
    w: mix('w'),
    s: mix('s'),
    zone: a.zone,
  };
}

function route(name, parts) {
  const walk = [],
    labels = [];
  let length = 0;
  for (const section of parts) {
    for (const point of section.path) {
      const p = place(point),
        q = walk.at(-1);
      const d = q ? hypot(...q.map((x, i) => p[i] - x)) : 0;
      if (walk.length && d < 0.0001) continue;
      length += d;
      if (point.label) labels.push([point.label, length]);
      walk.push(p);
    }
  }
  const stops = labels.map(([label, d]) => [label, d / length]);
  return { name, walk, stops, length, start: labels[0][0], end: labels.at(-1)[0] };
}

const returnPath = (s) => ({ path: s.path.slice().reverse() });

const cableway = [bank, cable, top],
  village = [east, street, dales];
const loop = [...village, west, ridge, { path: east.path.slice(0, east.stops.dream + 1).reverse() }];
export const trails = [
  route('登封桥 · 霞客古道登白岳', [bridge, ascent, ...village, west]),
  route('横江 · 九里十三亭', [bridge, ascent]),
  route('一天门 · 摩崖与洞府', [east]),
  route('月华天街 · 入太素宫', [{ path: street.path.slice(0, street.stops.taisu + 1) }, court]),
  route('小壶天 · 访玉虚宫', [street, dales]),
  route('方腊寨 · 登最高峰', [west]),
  route('凌虚道 · 由峰顶下山', [ridge, { path: east.path.slice(0, east.stops.dream + 1).reverse() }]),
  route('望仙楼 · 山顶环线', loop),
  route('横江北岸 · 索道上山', [bridge, ...cableway]),
  route('齐云索道 · 乘坐缆车', [cable]),
  route('白岳大环线 · 索道下山', [
    bridge,
    ascent,
    ...loop,
    ...[...cableway].reverse().map(returnPath),
    returnPath(bridge),
  ]),
];
