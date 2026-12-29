import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from 'three';
import { createHeight } from '../src/height.js';
import { navigation } from '../src/navigation.js';
import { buildLandmarks } from '../src/landmarks.js';
import { buildTerrain } from '../src/terrain.js';
import { addFlora } from '../src/flora.js';
import { sideStep, waypoints } from '../src/itinerary.js';
import { sections, place, ride, cable, bridgeLocal } from '../src/plan.js';

const b = readFileSync(new URL('../public/terrain.bin', import.meta.url));
const { height, raw } = createHeight(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const scene = new T.Scene(),
  site = buildLandmarks({ scene, height });
const nav = navigation({ ...site, height });
const stats = buildTerrain({ scene, height, raw, stone: new T.Texture() });
addFlora(scene, height);
scene.updateMatrixWorld(true);
test('300 m datum and continuous grades', () => {
  assert.equal(b.length, 1537 ** 2 * 2);
  assert(raw(0, 0) === 148.75);

  assert(stats.triangles > 380000);

  for (const { path } of sections) {
    for (let i = 1; i < path.length; i++) {
      assert(Math.abs(path[i].y - path[i - 1].y) < (path === cable.path ? 0.36 : 0.17));
    }
  }
  for (const o of scene.children)
    if (o.isMesh) {
      const v = o.geometry.getAttribute('position').array;
      for (let i = 0; i < v.length; i++)
        if (!Number.isFinite(v[i])) assert.fail(o.name + ' invalid position');
    }

  for (const s of [cable])
    for (const p of s.path) assert(p.y > height(p.x, p.z) + 0.114, JSON.stringify(p));
});
test('glTF rock colours stay finite and in gamut', () => {
  let checked = 0;
  scene.traverse((o) => {
    const color = o.geometry?.attributes.color;
    if (!o.userData.landmark || !color || color.normalized) return;
    const a = color.array;
    for (let i = 0; i < a.length; i++) {
      if (!(a[i] >= 0 && a[i] <= 1)) assert.fail(o.name + ' invalid colour ' + a[i]);
    }
    checked += color.count;
  });
  assert(checked > 10000);
});
test('Temple and bridge sightlines', () => {
  for (const [id, target, label] of [
    ['cave', [-1148, 158.6, 121], '方腊洞'],
    ['taisu', [-156, 175.71, 100.98], '玄天太素宫'],
    ['yuxu', [-801, 116.91, 182.96], '玉虚宫'],
    ['bridge', bridgeLocal(505, -135.43, -1291), '登封桥'],
  ]) {
    const p = new T.Vector3(...site.views.find((v) => v.id === id).eye);
    const d = new T.Vector3(...target).sub(p).normalize();
    const hit = new T.Raycaster(p, d, 0.1, 370).intersectObjects(scene.children)[0];
    assert(new RegExp(label).test(hit?.object.name), id + ' obscured by ' + hit?.object.name);
  }
});
test('Every camera has an unobstructed centre for the first four metres', () => {
  for (const v of site.views) {
    const eye = new T.Vector3(...v.eye);
    const direction = new T.Vector3(...v.target).sub(eye).normalize();
    const hit = new T.Raycaster(eye, direction, 0.02, 4).intersectObjects(scene.children)[0];
    assert(!hit, v.id + ' obscured by ' + hit?.object.name);
  }
});
test('All viewpoints above footings, unique IDs and safe transfer paths', () => {
  assert.equal(site.views.length, 30);
  assert.equal(new Set(site.views.map((v) => v.id)).size, site.views.length);
  assert.equal(new Set(site.views.map((v) => v.name)).size, site.views.length);
  for (const v of site.views) assert(site.trails[v.route], v.name + ' has no associated tour');
  let last = new T.Vector3(...site.views.at(-1).eye);
  for (const v of site.views) {
    const p = new T.Vector3(...v.eye);
    assert(p.y >= nav.clearance(p.x, p.z), v.id + ' below surface');
    const f = nav.fly(last, p);
    for (let j = 0; j <= 40; j++) {
      const q = f(j / 40, new T.Vector3());
      assert(q.y >= nav.clearance(q.x, q.z));
    }
    last = p;
  }
});
test('Route stations and continuous alignments', () => {
  const paths = site.trails;
  assert.equal(paths.length, 11);
  assert(paths[0].length > 6800 && paths[10].length > 10400);
  for (const [i, t] of paths.entries()) {
    const route = navigation({ ...site, height, walk: t.walk });
    assert(Math.abs(t.length - route.length) < 1e-6);
    const marks = waypoints(t);
    assert.equal(marks[0].t, 0);
    assert.equal(marks.at(-1).t, 1);
    for (let j = 1; j < marks.length; j++) assert(marks[j].t > marks[j - 1].t);
    for (let i = 1; i < t.walk.length; i++)
      assert(new T.Vector3(...t.walk[i]).distanceTo(new T.Vector3(...t.walk[i - 1])) < 1.3);
  }
});
test('Full headroom on both sides, including the cable car', (t) => {
  // Partition the actual generated triangles, including plants and terrain,
  // into a narrow corridor. Each test volume spans a walker from shin to head.
  const grid = new Map(),
    key = (i, j) => i + 4096 * j;
  const problems = new Map();
  let samples = 0,
    triangles = 0;
  function add(p, w, dy = 0.31, top = 1.98) {
    const box = new T.Box3(
      new T.Vector3(p.x - w, p.y + dy, p.z - w),
      new T.Vector3(p.x + w, p.y + top, p.z + w),
    );
    for (let i = Math.floor(box.min.x / 3); i <= Math.floor(box.max.x / 3); i++)
      for (let j = Math.floor(box.min.z / 3); j <= Math.floor(box.max.z / 3); j++) {
        const k = key(i, j);
        if (!grid.has(k)) grid.set(k, { lo: Infinity, hi: -Infinity, tests: [] });
        const cell = grid.get(k);
        cell.lo = Math.min(cell.lo, box.min.y);
        cell.hi = Math.max(cell.hi, box.max.y);
        cell.tests.push(box);
      }
    samples++;
  }
  for (const trail of [site.trails[10], site.trails[3]]) {
    const path = navigation({ ...site, height, walk: trail.walk });
    for (let d = 0; d <= path.length; d += 0.28) {
      for (const offset of [-0.68, -0.34, 0, 0.34, 0.68])
        add(sideStep(path, d, offset, path.footing(d)), 0.228);
    }
  }

  const tri = new T.Triangle(),
    bounds = new T.Box3(),
    m = new T.Matrix4(),
    world = new T.Matrix4();
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry,
      index = g.index.array,
      pos = g.attributes.position;
    for (let j = 0; j < (o.isInstancedMesh ? o.count : 1); j++) {
      world.copy(o.matrixWorld);
      if (o.isInstancedMesh) {
        o.getMatrixAt(j, m);
        world.multiply(m);
      }

      for (let k = 0; k < index.length; k += 3) {
        tri.a.fromBufferAttribute(pos, index[k]).applyMatrix4(world);
        tri.b.fromBufferAttribute(pos, index[k + 1]).applyMatrix4(world);
        tri.c.fromBufferAttribute(pos, index[k + 2]).applyMatrix4(world);
        bounds.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c);
        triangles++;
        if (
          bounds.min.x > 5000 ||
          bounds.max.x < -5400 ||
          bounds.min.z > 3200 ||
          bounds.max.z < -3200
        )
          continue;
        for (let a = Math.floor(bounds.min.x / 3); a <= Math.floor(bounds.max.x / 3); a++)
          for (let b = Math.floor(bounds.min.z / 3); b <= Math.floor(bounds.max.z / 3); b++) {
            const cell = grid.get(key(a, b));
            if (!cell || cell.lo > bounds.max.y || cell.hi < bounds.min.y) continue;
            for (const box of cell.tests) {
              if (!box.intersectsBox(bounds) || !box.intersectsTriangle(tri)) continue;
              const point = box.min.toArray().map(Math.round);
              const label = o.name + ' ' + point.map((v) => Math.floor(v / 4)).join(' ');
              if (!problems.has(label))
                problems.set(label, [o.name, point, tri.a.toArray().map((v) => v.toFixed(3))]);
            }
          }
      }
    }
  });
  t.diagnostic(
    samples + ' probe boxes, ' + triangles + ' triangles, ' + problems.size + ' conflicts',
  );

  assert.equal(
    problems.size,
    0,
    JSON.stringify(
      Array.from(
        new Set(
          [...problems.values()].map(
            ([name, point, tri]) => name + ' @ ' + point.join(' ') + ' near ' + tri.join(' '),
          ),
        ),
      ).slice(0, 54),
    ),
  );
});

test('Treads support both sides of all land trails', (t) => {
  const parse = new Map(),
    key = (a, b) => a + 4096 * b;
  const pt = new T.Vector3(),
    a = new T.Vector3(),
    b = a.clone(),
    c = a.clone();
  scene.traverse((o) => {
    if (!o.isMesh || !/· 路面/.test(o.name)) return;
    const g = o.geometry,
      p = g.attributes.position,
      index = g.index.array,
      n = g.attributes.normal;
    for (let k = 0; k < index.length; k += 3) {
      if (n.getY(index[k]) < 0.71) continue;
      a.fromBufferAttribute(p, index[k]);
      b.fromBufferAttribute(p, index[k + 1]);
      c.fromBufferAttribute(p, index[k + 2]);
      for (
        let i = Math.floor(Math.min(a.x, b.x, c.x) / 3);
        i <= Math.floor(Math.max(a.x, b.x, c.x) / 3);
        i++
      ) {
        for (
          let j = Math.floor(Math.min(a.z, b.z, c.z) / 3);
          j <= Math.floor(Math.max(a.z, b.z, c.z) / 3);
          j++
        ) {
          const id = key(i, j);
          if (!parse.has(id)) parse.set(id, []);
          parse.get(id).push(new T.Triangle(a.clone(), b.clone(), c.clone()));
        }
      }
    }
  });
  const ray = new T.Ray(new T.Vector3(), new T.Vector3(0, -1, 0));
  let samples = 0,
    missing = [];
  for (const trail of sections
    .filter((s) => !ride(s.zone))
    .map((s) => ({ walk: s.path.map((p) => place(p)) }))) {
    const path = navigation({ ...site, height, walk: trail.walk });
    for (let d = 0.09; d < path.length - 0.09; d += 0.27)
      for (const shift of [-0.68, 0, 0.68]) {
        const q = sideStep(path, d, shift, path.footing(d));

        const cell = parse.get(key(Math.floor(q.x / 3), Math.floor(q.z / 3))) ?? [];
        ray.origin.copy(q);
        ray.origin.y += 0.27;
        const found = cell.some(
          ({ a, b, c }) => ray.intersectTriangle(a, b, c, false, pt) && Math.abs(pt.y - q.y) < 0.235,
        );
        samples++;
        if (!found) missing.push([d, shift, q.toArray()]);
      }
  }
  t.diagnostic(samples + ' floor probes, ' + missing.length + ' gaps');
  assert.equal(missing.length, 0, JSON.stringify(missing.slice(0, 5)));
});
