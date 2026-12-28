// Simple hand-built 3D models made from basic shapes; no downloaded assets.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const mats = new Map();
const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: .75, ...o })); return mats.get(k); };
const add = (g, geo, c, x = 0, y = 0, z = 0, o) => { const m = new THREE.Mesh(geo, mat(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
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
const water = (g, w, d, x, z) => box(g, w, .04, d, '#1e88c8', x, .01, z);
const peak = (g, x, z, r, h, snow = true) => { cone(g, r, h, '#4d6b80', x, 0, z, 7); if (snow) cone(g, r * .36, h * .36, '#ffffff', x, h * .645, z, 7); };

function taj(g) {
  box(g, 6, .4, 5, '#e8e2d6', 0, 0, 0); box(g, 2.8, 2, 2.4, '#fbf7ef', 0, .4, 0);
  archWall(g, 1.3, 2.3, .15, [[0, .45, 1.8]], '#f4eee2', 1.28);
  [-.95, .95].forEach((x) => [.5, 1.45].forEach((y) => box(g, .45, .7, .05, '#9d948a', x, y, 1.21)));
  cyl(g, .85, .85, .35, '#fbf7ef', 0, 2.4, 0); dome(g, .95, '#ffffff', 0, 2.7, 0);
  [-.95, .95].forEach((x) => [-.75, .75].forEach((z) => { cyl(g, .26, .26, .3, '#fbf7ef', x, 2.4, z); dome(g, .3, '#fff', x, 2.65, z); }));
  [-2.6, 2.6].forEach((x) => [-2.1, 2.1].forEach((z) => { cyl(g, .13, .2, 3.2, '#fbf7ef', x, .4, z); [1.4, 2.5].forEach((y) => cyl(g, .25, .25, .07, '#e8e2d6', x, y, z)); dome(g, .2, '#fff', x, 3.6, z); }));
  water(g, .8, 3, 0, 4.2); [-.8, .8].forEach((x) => [3, 3.8, 4.6, 5.4].forEach((z) => tree(g, x, z, .55)));
}
function gateway(g) {
  const c = '#c99a5b'; archWall(g, 5.6, 2.6, 1.6, [[0, .85, 2.2], [-1.95, .38, 1.3], [1.95, .38, 1.3]], c);
  box(g, 5.9, .2, 1.9, '#a97c45', 0, 2.6, 0); box(g, 2.4, .55, 1.5, c, 0, 2.8, 0);
  [-1.15, 1.15].forEach((x) => [-.75, .75].forEach((z) => { cyl(g, .22, .22, 3.6, c, x, 0, z, 8); dome(g, .27, '#b98a4e', x, 3.6, z); }));
  water(g, 9, 3, 0, -3);
}
function indiaGate(g) {
  const c = '#c8875a'; box(g, 4.2, .3, 2.6, '#a86c45', 0, 0, 0); archWall(g, 3, 3.3, 1.3, [[0, .75, 2.6]], c);
  box(g, 3.4, .25, 1.6, '#a86c45', 0, 3.3, 0); box(g, 2.6, .7, 1.2, c, 0, 3.55, 0); box(g, 2, .2, 1, c, 0, 4.25, 0); cyl(g, .5, .3, .2, '#a86c45', 0, 4.45, 0);
  [-3, 3].forEach((x) => [-1, 0, 1].forEach((z) => tree(g, x, z * 1.4)));
}
function lotus(g) {
  water(g, 7, 7, 0, 0); cyl(g, 2.5, 2.7, .3, '#d8cfc4', 0, 0, 0, 9);
  [[9, 2, 1.7, .75], [9, 1.35, 2.3, .42], [6, .7, 2.9, .16]].forEach(([n, r, h, tilt], ring) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * .35; const p = new THREE.Group(); p.position.set(Math.cos(a) * r * .75, .3, Math.sin(a) * r * .75); p.rotation.y = -a;
      const shape = [[0, 0], [.55, .16], [.78, .36], [.62, .66], [.3, .86], [0, 1]].map(([x, y]) => new THREE.Vector2(x, y * h));
      const petal = add(p, new THREE.LatheGeometry(shape, 20), '#fdf6ee'); petal.scale.x = .28; const pivot = new THREE.Group(); pivot.add(petal); pivot.rotation.z = -tilt; p.add(pivot); g.add(p);
    }
  });
}
function hawaMahal(g) {
  const pink = '#d9736a';
  [[5.6, 1], [5, .9], [4.2, .8], [3, .7], [1.6, .6]].reduce((y, [w, h], i) => {
    box(g, w, h, 1.2 - i * .1, pink, 0, y, 0); box(g, w + .15, .08, 1.35 - i * .1, '#f4d7c0', 0, y + h, 0);
    for (let x = -w / 2 + .35; x < w / 2 - .2; x += .55) { box(g, .24, h * .5, .05, '#5a2b30', x, y + h * .2, .61 - i * .05); dome(g, .14, '#f4d7c0', x, y + h * .7, .62 - i * .05); }
    [-w / 2 + .25, w / 2 - .25].forEach((x) => dome(g, .24, pink, x, y + h, 0));
    return y + h + .08;
  }, 0);
  dome(g, .45, pink, 0, 4.4, 0);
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
  cyl(g, .05, .05, .9, '#e0a828', 0, 3.6, 0, 8); [-2.2, 2.2].forEach((x) => { tree(g, x, 1, 1.3); tree(g, x * 1.2, -.2); });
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

function hotelModel(g) {
  const h = new THREE.Group(); box(h, 1.6, .9, 1, '#f4e3c8', 0, 0, 0); box(h, 1.2, .6, .8, '#f4e3c8', 0, .9, 0); box(h, 1.75, .1, 1.15, '#e8156f', 0, .9, 0); box(h, 1.35, .1, .95, '#e8156f', 0, 1.5, 0);
  [-.5, 0, .5].forEach((x) => { box(h, .24, .4, .05, '#ffd08a', x, .2, .51); box(h, .2, .26, .05, '#ffd08a', x * .7, 1.08, .41); });
  h.position.set(4.3, 0, 2); h.rotation.y = -.45; g.add(h);
}

export function mount(el, key, withHotel) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b1030');
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 100); camera.position.set(7, 5.5, 11);
  scene.add(new THREE.HemisphereLight('#cfe4ff', '#4a3550', 1.7));
  const sun = new THREE.DirectionalLight('#ffe2c4', 2.2); sun.position.set(6, 10, 7); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); scene.add(sun);
  const world = new THREE.Group(); scene.add(world);
  cyl(world, 7.2, 6.6, .6, '#3f6b4a', 0, -.62, 0, 56); LANDMARKS[key][1](world); if (withHotel) hotelModel(world);
  el.appendChild(renderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.5, 0); controls.enablePan = false; controls.minDistance = 7; controls.maxDistance = 22; controls.maxPolarAngle = 1.5;
  controls.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches; controls.autoRotateSpeed = .8;
  const resize = () => { const { clientWidth: w, clientHeight: h } = el; renderer.setSize(w, h); camera.aspect = w / h; camera.fov = w < h ? 58 : 40; camera.updateProjectionMatrix(); };
  const watch = new ResizeObserver(resize); watch.observe(el); resize();
  renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
  return () => {
    renderer.setAnimationLoop(null); watch.disconnect(); controls.dispose();
    scene.traverse((o) => o.geometry?.dispose()); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
  };
}
