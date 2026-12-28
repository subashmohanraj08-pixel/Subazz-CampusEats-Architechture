// Simple hand-built 3D models made from basic shapes; no downloaded assets.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Textures are painted on a canvas at run time, so nothing extra is downloaded.
const KIND = {
  '#fbf7ef': 'marble', '#ffffff': 'marble', '#fff': 'marble', '#f4eee2': 'marble', '#e8e2d6': 'marble', '#fdf6ee': 'marble',
  '#d2a86a': 'stone', '#b58a4c': 'stone', '#c57f55': 'stone', '#a4623f': 'stone', '#d9736a': 'plaster', '#b5503f': 'stone', '#8a8f98': 'stone',
  '#6b3f22': 'wood', '#a8713d': 'wood', '#8a5530': 'wood', '#d9b36a': 'wood', '#4f7d45': 'grain', '#4d6b80': 'grain', '#e9cf9a': 'grain'
};
const textures = new Map();
function texture(kind) {
  if (textures.has(kind)) return textures.get(kind);
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
  if (kind === 'stone') for (let row = 0; row < 8; row++) for (let col = -1; col < 5; col++) {
    const v = 200 + rnd() * 55; x.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
    x.fillRect(col * 64 + (row % 2) * 32 + 1.5, row * 32 + 1.5, 61, 29);
  }
  if (kind === 'wood') for (let i = 0; i < 16; i++) { const v = 185 + rnd() * 70; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, i * 16, 256, 14); }
  if (kind === 'marble') { x.strokeStyle = 'rgba(120,125,145,.22)'; for (let i = 0; i < 26; i++) { x.beginPath(); let px = rnd() * 256, py = rnd() * 256; x.moveTo(px, py); for (let k = 0; k < 5; k++) x.lineTo((px += rnd() * 40 - 10), (py += rnd() * 30 - 15)); x.stroke(); } }
  for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(0,0,0,${rnd() * (kind === 'grain' ? .2 : .08)})`; x.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  textures.set(kind, t); return t;
}
// Same texture scale on every face, whatever the size of the block.
function mapByPosition(geo) {
  const { position: p, normal: n, uv } = geo.attributes;
  if (!uv || !n) return;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const [u, v] = ay >= ax && ay >= az ? [p.getX(i), p.getZ(i)] : ax >= az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)];
    uv.setXY(i, u * .6, v * .6);
  }
}
const mats = new Map();
const mat = (c, o = {}) => {
  const k = c + JSON.stringify(o);
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: KIND[c] === 'marble' ? .35 : .8, map: KIND[c] ? texture(KIND[c]) : null, ...o }));
  return mats.get(k);
};
const add = (g, geo, c, x = 0, y = 0, z = 0, o) => { if (KIND[c]) mapByPosition(geo); const m = new THREE.Mesh(geo, mat(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const box = (g, w, h, d, c, x, y, z) => add(g, new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z);
const cyl = (g, a, b, h, c, x, y, z, s = 20) => add(g, new THREE.CylinderGeometry(a, b, h, s), c, x, y + h / 2, z);
const cone = (g, r, h, c, x, y, z, s = 16) => add(g, new THREE.ConeGeometry(r, h, s), c, x, y + h / 2, z);
function dome(g, r, c, x, y, z) {
  const pts = [[.8, 0], [1, .35], [1.02, .65], [.9, .95], [.6, 1.22], [.25, 1.42], [.06, 1.62], [0, 1.66]].map(([a, b]) => new THREE.Vector2(a * r, b * r));
  add(g, new THREE.LatheGeometry(pts, 32), c, x, y, z);
  cyl(g, r * .03, r * .03, r * .5, '#d9a520', x, y + r * 1.6, z, 8);
}
// Flat wall with pointed arch openings, given as [centreX, halfWidth, height].
function archWall(g, w, h, d, arches, c, z = 0) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h); s.lineTo(w / 2, h); s.lineTo(w / 2, 0);
  [...arches].sort((a, b) => b[0] - a[0]).forEach(([x, r, t]) => { s.lineTo(x + r, 0); s.lineTo(x + r, t - r); s.quadraticCurveTo(x + r, t - r * .2, x, t); s.quadraticCurveTo(x - r, t - r * .2, x - r, t - r); s.lineTo(x - r, 0); });
  add(g, new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), c, 0, 0, z - d / 2);
}
const tree = (g, x, z, s = 1) => { cyl(g, .08 * s, .1 * s, .5 * s, '#6b4226', x, 0, z, 8); cone(g, .45 * s, 1.3 * s, '#2f6b3a', x, .4 * s, z, 9); };
const palm = (g, x, z) => { cyl(g, .07, .12, 1.8, '#8a6a42', x, 0, z, 8); for (let i = 0; i < 7; i++) { const l = add(g, new THREE.ConeGeometry(.14, 1.1, 5), '#2f8a4a', x + Math.cos(i * .9) * .45, 1.75, z + Math.sin(i * .9) * .45); l.rotation.set(Math.sin(i * .9) * 1.8, 0, -Math.cos(i * .9) * 1.8); } };
const water = (g, w, d, x, z) => add(g, new THREE.BoxGeometry(w, .04, d), '#2a7f8f', x, .03, z, { roughness: .06, metalness: .55 });
// Dark pointed-arch recess on a wall facing the given angle.
function niche(g, x, y, z, w, h, turn = 0, frame = '#d9cdb8', dark = '#6d6357') {
  const n = new THREE.Group(); n.position.set(x, y, z); n.rotation.y = turn;
  archWall(n, w * 1.35, h * 1.15, .04, [[0, w / 2, h]], frame); const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.quadraticCurveTo(-w / 2, h - w * .1, 0, h); s.quadraticCurveTo(w / 2, h - w * .1, w / 2, h - w / 2); s.lineTo(w / 2, 0);
  add(n, new THREE.ShapeGeometry(s), dark, 0, 0, -.005); g.add(n);
}
// Jagged rock with snow painted from a height line downwards.
const peak = (g, x, z, r, h, snow = true) => {
  const geo = new THREE.ConeGeometry(r, h, 24, 14); const p = geo.attributes.position; const colors = [];
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), edge = y > h / 2 - .01 ? 0 : 1, j = 1 + edge * .16 * (Math.sin(p.getX(i) * 7 + y * 5) + Math.cos(p.getZ(i) * 9 - y * 4)) / 2;
    p.setXYZ(i, p.getX(i) * j, y, p.getZ(i) * j);
    const c = new THREE.Color(snow && y > h * (.08 + .09 * Math.sin(p.getX(i) * 6 + p.getZ(i) * 5)) ? '#f6faff' : y < -h * .3 ? '#3f5a44' : '#66707f'); colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geo.computeVertexNormals();
  add(g, geo, '#ffffff', x, h / 2, z, { vertexColors: true, map: null, flatShading: true, roughness: .9 });
};

function taj(g) {
  box(g, 6.4, .18, 5.4, '#b5503f', 0, 0, 0); box(g, 5.8, .42, 4.8, '#e8e2d6', 0, .18, 0); const y = .6;
  box(g, 2.8, 2, 2.4, '#fbf7ef', 0, y, 0);
  [[0, 1.23, 0], [0, -1.23, Math.PI], [1.43, 0, Math.PI / 2], [-1.43, 0, -Math.PI / 2]].forEach(([x, z, a]) => {
    const face = new THREE.Group(); face.position.set(x, y, z); face.rotation.y = a; g.add(face);
    box(face, 1.3, 2.3, .1, '#f4eee2', 0, 0, -.03); niche(face, 0, 0, .05, .8, 1.85);
    [-.98, .98].forEach((dx) => [.12, 1.05].forEach((dy) => niche(face, dx, dy, .02, .38, .78)));
    [-.68, .68].forEach((dx) => { cyl(face, .03, .03, 2.5, '#fbf7ef', dx, 0, 0, 8); dome(face, .07, '#ffffff', dx, 2.5, 0); });
  });
  cyl(g, .9, .9, .5, '#fbf7ef', 0, y + 2, 0, 32); cyl(g, .95, .95, .08, '#e8e2d6', 0, y + 2.42, 0, 32); dome(g, 1.05, '#ffffff', 0, y + 2.45, 0);
  [-.95, .95].forEach((x) => [-.75, .75].forEach((z) => { for (let i = 0; i < 6; i++) cyl(g, .035, .035, .4, '#fbf7ef', x + Math.cos(i) * .22, y + 2, z + Math.sin(i) * .22, 6); dome(g, .33, '#ffffff', x, y + 2.4, z); }));
  [-2.6, 2.6].forEach((x) => [-2.1, 2.1].forEach((z) => { cyl(g, .13, .21, 3.3, '#fbf7ef', x, y, z); [1.1, 2.2, 3.3].forEach((h) => cyl(g, .27, .2, .12, '#e8e2d6', x, y + h, z)); for (let i = 0; i < 6; i++) cyl(g, .02, .02, .3, '#fbf7ef', x + Math.cos(i) * .14, y + 3.4, z + Math.sin(i) * .14, 6); dome(g, .2, '#ffffff', x, y + 3.7, z); }));
  box(g, 1.9, .06, 3.6, '#b5503f', 0, 0, 4.4); water(g, .8, 3.2, 0, 4.4); [-.75, .75].forEach((x) => [3, 3.6, 4.2, 4.8, 5.4, 6].forEach((z) => tree(g, x, z, .45)));
}
function gateway(g) {
  const c = '#d2a86a', d = '#b58a4c'; box(g, 6.6, .12, 2.6, d, 0, 0, 0);
  archWall(g, 5.6, 2.6, 1.6, [[0, .85, 2.2], [-1.95, .38, 1.3], [1.95, .38, 1.3]], c);
  [1.55, 2.55].forEach((y) => box(g, 5.8, .1, 1.8, d, 0, y, 0)); box(g, 6, .12, 2, d, 0, 2.65, 0);
  for (let x = -2.8; x <= 2.85; x += .2) box(g, .07, .14, 1.92, c, x, 2.51, 0);
  [-1.95, 1.95].forEach((x) => [-.82, .82].forEach((z) => { for (let i = -3; i <= 3; i++) box(g, .025, .72, .02, '#6d5330', x + i * .11, 1.72, z); [1.9, 2.1, 2.3].forEach((y) => box(g, .72, .025, .02, '#6d5330', x, y, z)); }));
  box(g, 2.4, .65, 1.5, c, 0, 2.75, 0); box(g, 1.7, .36, .05, d, 0, 2.9, .76); box(g, 2.6, .1, 1.7, d, 0, 3.4, 0);
  [-1.15, 1.15].forEach((x) => [-.8, .8].forEach((z) => { cyl(g, .22, .25, 3.55, c, x, 0, z, 8); [1.55, 2.65, 3.3].forEach((y) => cyl(g, .3, .3, .1, d, x, y, z, 8)); cyl(g, .18, .18, .35, c, x, 3.55, z, 8); dome(g, .27, d, x, 3.9, z); }));
  [-2.75, 2.75].forEach((x) => [-.75, .75].forEach((z) => dome(g, .16, d, x, 2.77, z)));
  water(g, 10, 3.4, 0, -3.2);
}
function indiaGate(g) {
  const c = '#c57f55', d = '#a4623f'; box(g, 4.6, .16, 3, d, 0, 0, 0); box(g, 4.2, .16, 2.6, c, 0, .16, 0);
  const front = new THREE.Group(); front.position.y = .3; g.add(front); archWall(front, 3, 3.2, 1.3, [[0, .75, 2.55]], c);
  [-1.15, 1.15].forEach((x) => [-.68, .68].forEach((z) => { box(g, .66, .5, .08, d, x, .3, z); box(g, .62, .08, .1, d, x, 1.9, z); const ring = add(g, new THREE.TorusGeometry(.2, .045, 10, 24), d, x, 2.75, z * 1.02); ring.castShadow = false; }));
  [2.15, 3.5].forEach((y) => box(g, 3.35, .14, 1.6, d, 0, y, 0)); for (let x = -1.5; x <= 1.55; x += .2) box(g, .08, .12, 1.52, c, x, 3.38, 0);
  box(g, 2.6, .75, 1.2, c, 0, 3.64, 0); box(g, 1.5, .2, .04, d, 0, 3.95, .61); box(g, 2.8, .1, 1.35, d, 0, 4.39, 0); box(g, 2, .22, 1, c, 0, 4.49, 0); cyl(g, .55, .3, .22, d, 0, 4.71, 0);
  cyl(g, .2, .25, .25, '#222222', 0, .3, 0); add(g, new THREE.ConeGeometry(.14, .42, 10), '#ff9b2f', 0, .77, 0, { emissive: '#ff6a00', emissiveIntensity: 1.2 });
  box(g, 1.4, .03, 5, '#b5503f', 0, 0, 3.6); [-3, 3].forEach((x) => [-2, -.6, .8, 2.2, 3.6].forEach((z) => tree(g, x, z, .9)));
}
function lotus(g) {
  cyl(g, 4.4, 4.4, .06, '#b5503f', 0, 0, 0, 40);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const pool = water(g, 1.5, .9, Math.cos(a) * 3.3, Math.sin(a) * 3.3); pool.rotation.y = Math.PI / 2 - a; pool.position.y = .07; const lamp = add(g, new THREE.SphereGeometry(.09, 8, 8), '#ffd27a', Math.cos(a + .35) * 2.9, .2, Math.sin(a + .35) * 2.9, { emissive: '#ffae33', emissiveIntensity: 1.5 }); lamp.castShadow = false; }
  cyl(g, 2.5, 2.7, .3, '#e8e2d6', 0, 0, 0, 9);
  [[9, 2, 1.7, .75], [9, 1.35, 2.3, .42], [6, .7, 2.9, .16]].forEach(([n, r, h, tilt], ring) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * .35; const p = new THREE.Group(); p.position.set(Math.cos(a) * r * .75, .3, Math.sin(a) * r * .75); p.rotation.y = -a;
      const shape = [[0, 0], [.55, .16], [.78, .36], [.62, .66], [.3, .86], [0, 1]].map(([x, y]) => new THREE.Vector2(x, y * h));
      const petal = add(p, new THREE.LatheGeometry(shape, 20), '#fdf6ee'); petal.scale.x = .28; const pivot = new THREE.Group(); pivot.add(petal); pivot.rotation.z = -tilt; p.add(pivot); g.add(p);
    }
  });
}
function hawaMahal(g) {
  const pink = '#d9736a', trim = '#fff1e2';
  [[6, 1], [5.4, .9], [4.6, .85], [3.4, .75], [2.2, .65], [1.1, .55]].reduce((y, [w, h], i) => {
    const d = 1.1 - i * .08; box(g, w, h, d, pink, 0, y, 0); box(g, w + .12, .07, d + .14, trim, 0, y + h, 0);
    const n = Math.max(1, Math.round(w / .6));
    for (let k = 0; k < n; k++) {
      const x = -w / 2 + (w / n) * (k + .5);
      const bay = add(g, new THREE.CylinderGeometry(.22, .22, h * .72, 8, 1, false, -Math.PI / 2, Math.PI), pink, x, y + h * .46, d / 2);
      bay.scale.z = .8; [y + h * .08, y + h * .8].forEach((yy) => { const lip = cyl(g, .25, .25, .05, trim, x, yy, d / 2, 8); lip.scale.z = .8; });
      [-.1, 0, .1].forEach((dx) => box(g, .065, h * .34, .03, '#4a1f26', x + dx, y + h * .3, d / 2 + .17 - Math.abs(dx) * .35));
      const cap = add(g, new THREE.SphereGeometry(.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#b5503f', x, y + h * .85, d / 2 + .02); cap.scale.set(1, .75, .8);
    }
    [-w / 2 + .15, w / 2 - .15].forEach((x) => dome(g, .17, pink, x, y + h + .05, 0));
    return y + h + .07;
  }, 0);
  dome(g, .36, pink, 0, 4.95, 0); box(g, 7, .08, 2.6, '#b58a4c', 0, 0, .5);
}
function lakePalace(g) {
  water(g, 9, 7, 0, 0); box(g, 4.4, .3, 2.8, '#e9dcc4', 0, .03, 0); box(g, 3.4, 1.2, 1.9, '#fff6e6', 0, .3, 0); box(g, 1.6, .8, 1.3, '#fff6e6', 0, 1.5, 0);
  for (let x = -1.4; x <= 1.5; x += .46) box(g, .22, .6, .05, '#7a6348', x, .55, .97);
  dome(g, .5, '#f1d9a5', 0, 2.3, 0); [-1.6, 1.6].forEach((x) => [-.8, .8].forEach((z) => { cyl(g, .24, .24, 1.5, '#fff6e6', x, .3, z, 8); dome(g, .3, '#f1d9a5', x, 1.8, z); }));
  peak(g, -3.6, -3, 1.6, 2, false); peak(g, 3.4, -3.2, 2, 2.6, false);
}
function temple(g) {
  peak(g, -2.6, -3, 2.6, 4.6); peak(g, 1, -3.8, 3, 5.6); peak(g, 3.6, -2.4, 2, 3.4);
  [[2.2, 0], [1.7, 1.25], [1.2, 2.35]].forEach(([w, y]) => { box(g, w * .72, .85, w * .72, '#8a5530', 0, y, 0); const r = cone(g, w, .55, '#c0334d', 0, y + .8, 0, 4); r.rotation.y = Math.PI / 4; });
  cyl(g, .05, .05, .9, '#e0a828', 0, 3.6, 0, 8); dome(g, .16, '#e0a828', 0, 3.45, 0);
  for (let i = 0; i < 22; i++) { const u = i / 21; box(g, .15, .2, .02, ['#1e66d0', '#f4f4f4', '#d7344b', '#2f9e55', '#f2c230'][i % 5], -2.6 + u * 5.2, 1.9 + Math.abs(u - .5) * 1.6, 1.2); }
  [[2.2, 0], [1.7, 1.25], [1.2, 2.35]].forEach(([w, y]) => { for (let x = -w * .28; x <= w * .3; x += w * .14) box(g, .08, .4, .04, '#f2c879', x, y + .25, w * .37); }); [-2.2, 2.2].forEach((x) => { tree(g, x, 1, 1.3); tree(g, x * 1.2, -.2); });
}
function lighthouse(g) {
  water(g, 9, 4, 0, -2.6); box(g, 9, .1, 3.4, '#e9cf9a', 0, 0, 1);
  for (let i = 0; i < 5; i++) cyl(g, .72 - i * .08, .8 - i * .08, .7, i % 2 ? '#d7344b' : '#ffffff', -1, .1 + i * .7, 0);
  cyl(g, .5, .5, .1, '#222', -1, 3.6, 0); cyl(g, .3, .3, .45, '#ffd66b', -1, 3.7, 0); cone(g, .45, .45, '#d7344b', -1, 4.15, 0);
  palm(g, 1.2, .6); palm(g, 2.4, 1.4); palm(g, -3, 1.2);
}
function houseboat(g) {
  water(g, 9, 7, 0, 0); const hull = cyl(g, .7, .7, 3.4, '#6b3f22', 0, -.1, 0, 12); hull.rotation.z = Math.PI / 2; hull.position.y = .25; hull.scale.x = .55;
  [-1.7, 1.7].forEach((x, i) => { const tip = cone(g, .7, 1.2, '#6b3f22', 0, 0, 0, 12); tip.rotation.z = i ? -Math.PI / 2 : Math.PI / 2; tip.scale.x = .55; tip.position.set(x * 1.35, .25, 0); });
  box(g, 2.8, .7, 1.1, '#a8713d', 0, .6, 0); const roof = cyl(g, .72, .72, 3, '#d9b36a', 0, 0, 0, 16); roof.rotation.z = Math.PI / 2; roof.position.y = 1.3; roof.scale.x = .6;
  for (let x = -1.1; x <= 1.2; x += .55) box(g, .28, .34, .05, '#2b1a10', x, .78, .56);
  [[-3.4, -2], [-2.4, -2.6], [3.2, -2.2], [3.8, 1.8]].forEach(([x, z]) => palm(g, x, z));
}
function hills(g) {
  [[-2.4, -2, 2.4, '#3f8a45'], [1.6, -2.6, 3, '#2f7a3e'], [3.4, .2, 1.6, '#57a04c'], [-3.2, 1.2, 1.4, '#57a04c']].forEach(([x, z, r, c]) => { const h = add(g, new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), c, x, 0, z); h.scale.y = .7; });
  for (let row = 0; row < 5; row++) for (let x = -2; x <= 2; x += .42) add(g, new THREE.SphereGeometry(.16, 8, 6), '#4fae4a', x, .1, .2 + row * .5);
  box(g, .5, 2, .1, '#bfe8ff', 1.2, 0, -.45); water(g, 1.6, .9, 1.2, 0); tree(g, -1.5, -.4, 1.2); tree(g, 2.6, 1.8);
}
function bridge(g) {
  water(g, 9, 3, 0, 0); [-2.6, 2.6].forEach((x) => { box(g, .5, 2.6, 1, '#c9793d', x, 0, 0); cone(g, .45, .6, '#d7344b', x, 2.6, 0, 4); });
  box(g, 6.4, .15, .8, '#8a8f98', 0, .9, 0);
  [-.42, .42].forEach((z) => { for (let x = -2.3; x <= 2.3; x += .42) { const top = 1.35 + (x * x) / 5.3; box(g, .03, top - .95, .03, '#e8e8ee', x, .97, z); add(g, new THREE.SphereGeometry(.07, 6, 6), '#e8e8ee', x, top, z); } });
  peak(g, -3, -3.4, 2.4, 3, false); peak(g, 2.6, -3.6, 2.8, 4, false);
}
function toyTrain(g) {
  peak(g, -2.2, -3, 2.6, 4.4); peak(g, 2, -3.4, 3, 5.2);
  [-.35, .35].forEach((z) => box(g, 8, .08, .08, '#555', 0, .02, z + .6)); for (let x = -3.8; x < 4; x += .45) box(g, .14, .04, 1, '#6b4226', x, 0, .6);
  box(g, 1.3, .6, .7, '#1b2a6b', -1.6, .35, .6); cyl(g, .12, .18, .5, '#222', -2, .95, .6, 10); box(g, .5, .5, .7, '#1b2a6b', -1.2, .95, .6);
  [0, 1.45].forEach((x) => { box(g, 1.3, .75, .72, '#2a5bd7', x, .35, .6); box(g, 1.4, .12, .8, '#eee', x, 1.1, .6); [-.4, 0, .4].forEach((dx) => box(g, .24, .28, .05, '#ffe9a8', x + dx, .65, .98)); });
  [-2.1, -1.2, -.4, .35, 1.1, 1.8].forEach((x) => { const w = cyl(g, .16, .16, .1, '#c0334d', x, 0, 0, 12); w.rotation.x = Math.PI / 2; w.position.set(x, .25, 1); });
  tree(g, -3.4, -.8, 1.4); tree(g, 3.3, -.6, 1.3);
}

export const DELHI = ['India Gate', 'Lotus Temple'];
export const LANDMARKS = {
  Mumbai: ['Gateway of India', gateway], Lonavala: ['Ghat hills and waterfall', hills], Goa: ['Beach lighthouse', lighthouse],
  Alleppey: ['Backwater houseboat', houseboat], Munnar: ['Tea garden hills', hills], Ooty: ['Nilgiri hills', hills], Kodaikanal: ['Misty lake hills', hills],
  Coorg: ['Coffee hills and falls', hills], Jaipur: ['Hawa Mahal', hawaMahal], Udaipur: ['Lake palace', lakePalace], Agra: ['Taj Mahal', taj],
  Manali: ['Himalayan temple', temple], Rishikesh: ['Suspension bridge over the Ganga', bridge], Darjeeling: ['Toy train', toyTrain],
  'India Gate': ['India Gate', indiaGate], 'Lotus Temple': ['Lotus Temple', lotus]
};

// The hotel: a small heritage haveli with lit arched windows and a name board.
function hotelModel(g) {
  const h = new THREE.Group(), wall = '#f4eee2', trim = '#6b7a2f', tile = '#a4623f', glow = { emissive: '#ffb347', emissiveIntensity: .7 };
  box(h, 2.7, .14, 1.7, '#b58a4c', 0, 0, 0);
  box(h, 2.3, .85, 1.2, wall, 0, .14, 0); box(h, 2.45, .09, 1.35, trim, 0, .99, 0);
  box(h, 1.9, .7, 1, wall, 0, 1.08, 0); box(h, 2.05, .09, 1.15, trim, 0, 1.78, 0);
  const window_ = (x, y, z, w, hh) => { box(h, w, hh, .03, '#ffd08a', x, y, z); const top = add(h, new THREE.CircleGeometry(w / 2, 14, 0, Math.PI), '#ffd08a', x, y + hh, z + .016, glow); top.castShadow = false; box(h, .02, hh, .02, trim, x, y, z + .022); };
  [-.85, -.45, .45, .85].forEach((x) => window_(x, .35, .61, .22, .34));
  [-.6, -.2, .2, .6].forEach((x) => window_(x, 1.28, .51, .2, .24));
  box(h, .38, .55, .04, '#6b3f22', 0, .14, .61); add(h, new THREE.CircleGeometry(.19, 16, 0, Math.PI), '#6b3f22', 0, .69, .635);
  [-.3, .3].forEach((x) => cyl(h, .035, .045, .65, trim, x, .14, .82, 8)); box(h, .8, .06, .34, tile, 0, .79, .72);
  box(h, 1.7, .03, .22, trim, 0, 1.17, .6); for (let x = -.82; x <= .85; x += .11) box(h, .018, .14, .018, trim, x, 1.2, .7); box(h, 1.7, .02, .03, trim, 0, 1.34, .7);
  [-.8, .8].forEach((x) => { for (const dx of [-.14, .14]) for (const dz of [-.14, .14]) cyl(h, .02, .02, .26, wall, x + dx, 1.87, dz, 6); dome(h, .24, tile, x, 2.13, 0); });
  box(h, .7, .2, .5, wall, 0, 1.87, 0); dome(h, .32, tile, 0, 2.07, 0);
  const c = document.createElement('canvas'); c.width = 512; c.height = 72; const pen = c.getContext('2d');
  pen.fillStyle = '#2c3510'; pen.fillRect(0, 0, 512, 72); pen.fillStyle = '#e9f2b0'; pen.font = '600 34px Georgia, serif'; pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.fillText('THE GREAT INDIAN HOTEL', 256, 38, 490);
  const name = new THREE.CanvasTexture(c); name.colorSpace = THREE.SRGBColorSpace;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .24), new THREE.MeshBasicMaterial({ map: name, toneMapped: false })); board.position.set(0, .96, .73); h.add(board);
  [-1.2, 1.2].forEach((x) => { cyl(h, .1, .08, .16, tile, x, .14, .72, 8); add(h, new THREE.SphereGeometry(.17, 10, 8), '#4f7d45', x, .42, .72); });
  h.position.set(4.65, 0, 2.7); h.rotation.y = -.3; g.add(h);
}

// Sky colours chosen to suit each place.
const SKY = {
  Agra: ['#5b8fc9', '#f7d9c4'], 'India Gate': ['#6d7f8c', '#d9d6cc'], 'Lotus Temple': ['#8f7fc4', '#ff9a7e'], Jaipur: ['#1f8fc0', '#bfe9f0'],
  Manali: ['#1593c9', '#d6f1fa'], Mumbai: ['#3d7ec4', '#f3dcc0'], Udaipur: ['#4a5aa8', '#f3b79a'], Alleppey: ['#2f6fa8', '#cde9df'], Darjeeling: ['#5a86c8', '#ffd9c2']
};

export function mount(el, key, withHotel) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const [top, low] = SKY[key] ?? ['#3f86d8', '#cfe8ff'];
  const sky = document.createElement('canvas'); sky.width = 4; sky.height = 256; const pen = sky.getContext('2d');
  const fade = pen.createLinearGradient(0, 0, 0, 256); fade.addColorStop(0, top); fade.addColorStop(.75, low); pen.fillStyle = fade; pen.fillRect(0, 0, 4, 256);
  const backdrop = new THREE.CanvasTexture(sky); backdrop.colorSpace = THREE.SRGBColorSpace; scene.background = backdrop;
  const pmrem = new THREE.PMREMGenerator(renderer); const env = pmrem.fromScene(new RoomEnvironment(), .04); scene.environment = env.texture; scene.environmentIntensity = .35;
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 100); camera.position.set(7, 5.5, 11);
  scene.add(new THREE.HemisphereLight('#dcecff', '#7a5a45', 1.1));
  const sun = new THREE.DirectionalLight('#ffd9a8', 2.8); sun.position.set(6, 10, 7); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); scene.add(sun);
  const world = new THREE.Group(); scene.add(world);
  cyl(world, 7.2, 6.6, .6, '#4f7d45', 0, -.62, 0, 56); LANDMARKS[key][1](world); if (withHotel) hotelModel(world);
  el.appendChild(renderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.5, 0); controls.enablePan = false; controls.minDistance = 7; controls.maxDistance = 22; controls.maxPolarAngle = 1.5;
  controls.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches; controls.autoRotateSpeed = .8;
  const resize = () => { const { clientWidth: w, clientHeight: h } = el; renderer.setSize(w, h); camera.aspect = w / h; camera.fov = w < h ? 58 : 40; camera.updateProjectionMatrix(); };
  const watch = new ResizeObserver(resize); watch.observe(el); resize();
  renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
  return () => {
    renderer.setAnimationLoop(null); watch.disconnect(); controls.dispose();
    scene.traverse((o) => o.geometry?.dispose()); backdrop.dispose(); env.dispose(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
  };
}
