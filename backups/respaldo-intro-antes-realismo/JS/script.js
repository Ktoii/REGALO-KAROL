import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const canvas = document.querySelector('#garden');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#09050a');
scene.fog = new THREE.Fog('#09050a', 5, 12);
const camera = new THREE.PerspectiveCamera(34, 1, .1, 30);
camera.position.set(0, 0, 6.2);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

scene.add(new THREE.HemisphereLight('#ffe8f2', '#1e1020', 1.8));
const key = new THREE.DirectionalLight('#fff1e9', 3.0); key.position.set(-2, 3, 4); scene.add(key);
const rim = new THREE.PointLight('#f17bb9', 18, 9); rim.position.set(1.7, 1.4, -1); scene.add(rim);
const fill = new THREE.PointLight('#a778ff', 7, 8); fill.position.set(-2, -.3, 2); scene.add(fill);

const garden = document.querySelector('.garden');
const introCanvas = document.querySelector('#introCanvas');
const introContext = introCanvas.getContext('2d');
const caption = document.querySelector('#gardenCaption');
const stageStatus = document.querySelector('#stageStatus');
const skipIntro = document.querySelector('#skipIntro');
const button = document.querySelector('#letterButton');
const letter = document.querySelector('#letter');
let modelReady = false;
let introFinished = false;
let introStartedAt = performance.now();

function finishIntro() {
  introFinished = true;
  if (!modelReady) return;
  garden.classList.add('is-three');
  button.hidden = false;
  button.classList.add('is-visible');
  caption.textContent = 'arrastra para girar · hecho con cariño';
  stageStatus.textContent = 'Los lirios han florecido. Puedes girar el ramo y abrir la carta.';
}

function sizeIntroCanvas() {
  const rect = introCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
  introCanvas.width = Math.round(rect.width * dpr);
  introCanvas.height = Math.round(rect.height * dpr);
  introContext.setTransform(dpr, 0, 0, dpr, 0, 0);
}

const smooth = value => { const x = THREE.MathUtils.clamp(value, 0, 1); return x * x * (3 - 2 * x); };
function drawDot(x, y, color, alpha = 1, radius = 1.65) {
  introContext.globalAlpha = alpha;
  introContext.fillStyle = color;
  introContext.beginPath(); introContext.arc(x, y, radius, 0, Math.PI * 2); introContext.fill();
}
function dotCurve(start, control, end, progress, color, phase = 0, alpha = 1) {
  const steps = 66, count = Math.max(1, Math.floor(steps * progress));
  for (let i = 0; i <= count; i++) {
    const t = i / steps, inv = 1 - t;
    const x = inv * inv * start.x + 2 * inv * t * control.x + t * t * end.x;
    const y = inv * inv * start.y + 2 * inv * t * control.y + t * t * end.y;
    drawDot(x, y, color, alpha * (.7 + .3 * Math.sin(i * .8 + phase)), 1.5);
  }
}
function drawBlossom(cx, cy, size, progress, phase) {
  if (progress <= 0) return;
  for (let petal = 0; petal < 6; petal++) {
    const angle = -Math.PI / 2 + petal * Math.PI / 3 + phase;
    const open = progress;
    const steps = 20, across = 8;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const length = size * open * t;
      const width = size * .22 * Math.sin(Math.PI * t) * open;
      for (let j = -across; j <= across; j++) {
        const v = j / across, side = v * width;
        const x = cx + Math.cos(angle) * length - Math.sin(angle) * side;
        const y = cy + Math.sin(angle) * length + Math.cos(angle) * side;
        const shade = t > .76 ? '#ffacd2' : (Math.abs(v) < .32 ? '#fff0fa' : '#ef9ec9');
        drawDot(x, y, shade, .78 + .22 * Math.sin(i * .62 + j), 1.45);
      }
    }
  }
  for (let i = 0; i < 9; i++) {
    const a = i * Math.PI * 2 / 9;
    drawDot(cx + Math.cos(a) * size * .08, cy + Math.sin(a) * size * .08, '#ffe8b1', .95, 1.8);
  }
}
function drawButterfly(x, y, time, alpha) {
  const flap = .45 + .55 * Math.abs(Math.sin(time * 8));
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      drawDot(x + side * (3 + t * 12), y - t * 6 * flap + Math.sin(t * Math.PI) * 5,
        i % 2 ? '#f6b4de' : '#d8c4ff', alpha * (1 - t * .24), 2.1 - t * .7);
    }
  }
  drawDot(x, y + 2, '#fff2df', alpha, 1.4);
}

function drawIntro(now) {
  if (introFinished) return;
  const w = introCanvas.clientWidth, h = introCanvas.clientHeight;
  if (!w || !h) { requestAnimationFrame(drawIntro); return; }
  const time = (now - introStartedAt) / 1000;
  const unit = Math.min(w, h);
  introContext.globalAlpha = 1;
  introContext.fillStyle = '#09050a'; introContext.fillRect(0, 0, w, h);
  const backgroundGlow = introContext.createRadialGradient(w * .5, h * .52, 4, w * .5, h * .52, unit * .55);
  backgroundGlow.addColorStop(0, '#241326'); backgroundGlow.addColorStop(1, '#09050a');
  introContext.fillStyle = backgroundGlow; introContext.fillRect(0, 0, w, h);
  // Slow, scattered fireflies echo the drifting sparks in lirio.py.
  for (let i = 0; i < 42; i++) {
    const x = w * (.12 + ((i * 37) % 73) / 100) + Math.sin(time * .6 + i) * 3;
    const y = h * (.17 + ((i * 19) % 68) / 100) + Math.cos(time * .45 + i * 2) * 2;
    drawDot(x, y, i % 5 === 0 ? '#ffdab4' : '#d895cf', .22 + .48 * (.5 + .5 * Math.sin(time * 2 + i)), i % 5 === 0 ? 1.25 : .8);
  }
  const base = { x: w * .5, y: h * .86 };
  const flowers = [
    { x: w * .5, y: h * .48, scale: unit * .105, delay: .45 },
    { x: w * .27, y: h * .61, scale: unit * .078, delay: .8 },
    { x: w * .73, y: h * .61, scale: unit * .078, delay: 1.0 }
  ];
  for (const [index, flower] of flowers.entries()) {
    const stemProgress = smooth((time - flower.delay) / 2.15);
    const start = { x: base.x + (flower.x - base.x) * .3, y: base.y };
    const control = { x: (start.x + flower.x) / 2 + (index - 1) * unit * .04, y: (start.y + flower.y) / 2 };
    dotCurve(start, control, { x: flower.x, y: flower.y }, stemProgress, '#69b985', index * 2);
    for (let leaf = 0; leaf < 3; leaf++) {
      const appear = smooth((time - flower.delay - .6 - leaf * .34) / .75) * stemProgress;
      const t = .34 + leaf * .19, lx = start.x + (flower.x - start.x) * t, ly = start.y + (flower.y - start.y) * t;
      const side = (leaf + index) % 2 ? -1 : 1;
      const end = { x: lx + side * unit * .11 * appear, y: ly - unit * .025 * appear };
      dotCurve({ x: lx, y: ly }, { x: lx + side * unit * .07 * appear, y: ly - unit * .07 * appear }, end, 1, '#79cb91', leaf * 3 + index, appear);
      dotCurve({ x: lx, y: ly }, { x: lx + side * unit * .07 * appear, y: ly - unit * .07 * appear }, end, 1, '#79cb91', leaf * 3 + index, appear * .55);
    }
    const bloom = smooth((time - 2.35 - flower.delay * .35) / 1.75);
    drawBlossom(flower.x, flower.y, flower.scale, bloom, index * .16);
  }
  const butterflyProgress = smooth((time - .18) / 1.9);
  const butterflyX = THREE.MathUtils.lerp(w * 1.04, w * .53, butterflyProgress);
  const butterflyY = h * (.42 - Math.sin(butterflyProgress * Math.PI) * .12) + Math.sin(time * 5) * 4;
  drawButterfly(butterflyX, butterflyY, time, time < 2.7 ? 1 : Math.max(0, 1 - (time - 2.7) / .55));
  if (time > 4.15) {
    for (let curl = 0; curl < 3; curl++) {
      const p = smooth((time - 4.15 - curl * .18) / .9);
      const cx = flowers[0].x + unit * (.12 + curl * .035), cy = flowers[0].y + unit * (.02 + curl * .03);
      let previous = null;
      for (let step = 0; step < 42 * p; step++) {
        const a = step / 41 * Math.PI * 2.4, r = step / 41 * unit * .04;
        const point = { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
        if (previous) drawDot(point.x, point.y, '#efadd5', .62, 1.1);
        previous = point;
      }
    }
  }
  introContext.globalAlpha = 1;
  if (time >= 7.25) finishIntro();
  if (!introFinished) requestAnimationFrame(drawIntro);
}

sizeIntroCanvas();
new ResizeObserver(sizeIntroCanvas).observe(introCanvas);
skipIntro.addEventListener('click', finishIntro);
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) introFinished = true;
else requestAnimationFrame(drawIntro);

const bouquet = new THREE.Group(); scene.add(bouquet);
// A soft rose-gold halo makes the flowers read clearly against the dark garden.
const haloCanvas = document.createElement('canvas'); haloCanvas.width = haloCanvas.height = 256;
const haloContext = haloCanvas.getContext('2d');
const haloGradient = haloContext.createRadialGradient(128, 128, 4, 128, 128, 126);
haloGradient.addColorStop(0, 'rgba(229, 137, 180, .25)');
haloGradient.addColorStop(.48, 'rgba(133, 72, 129, .13)');
haloGradient.addColorStop(1, 'rgba(28, 13, 31, 0)');
haloContext.fillStyle = haloGradient; haloContext.fillRect(0, 0, 256, 256);
const haloTexture = new THREE.CanvasTexture(haloCanvas);
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture, transparent: true, depthWrite: false }));
halo.position.set(0, .15, -2.2); halo.scale.set(4.2, 4.2, 1); scene.add(halo);
const bloomGlow = new THREE.Group(); bouquet.add(bloomGlow);
for (const [x, y, size] of [[-.88, .02, 1.3], [0, .42, 1.65], [.88, .02, 1.3]]) {
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture, color: '#ffd1e4', transparent: true, opacity: .72, depthWrite: false }));
  glow.position.set(x, y, -1.05); glow.scale.set(size, size, 1); bloomGlow.add(glow);
}

const loader = new GLTFLoader();
loader.load('assets/pink-lily-source.glb', ({ scene: model }) => {
  // Use a textured, high-detail lily mesh as the source for the arranged bouquet.
  const bounds = new THREE.Box3().setFromObject(model);
  const sourceHeight = bounds.getSize(new THREE.Vector3()).y;
  const sourceCenter = bounds.getCenter(new THREE.Vector3());
  const arrangement = [
    { height: 2.08, x: 0, y: -1.34, z: .02, rz: -.08, ry: -.32 },
    { height: 1.62, x: -.88, y: -1.43, z: -.22, rz: -.15, ry: .28 },
    { height: 1.62, x: .88, y: -1.43, z: -.18, rz: .15, ry: -.45 }
  ];
  for (const spec of arrangement) {
    const holder = new THREE.Group();
    const flower = model.clone(true);
    const scale = spec.height / sourceHeight;
    flower.scale.setScalar(scale);
    flower.position.set(-sourceCenter.x * scale, -bounds.min.y * scale, -sourceCenter.z * scale);
    flower.traverse(object => {
      if (object.isMesh) { object.castShadow = true; object.receiveShadow = true; }
    });
    holder.add(flower); holder.position.set(spec.x, spec.y, spec.z);
    holder.rotation.set(0, spec.ry, spec.rz); bouquet.add(holder);
  }
  modelReady = true;
  if (introFinished) finishIntro();
}, undefined, error => {
  console.error('No se pudo cargar el modelo 3D de los lirios.', error);
  const message = document.createElement('div');
  message.className = 'garden-error';
  message.textContent = 'No se pudo cargar el ramo 3D. Abre el regalo con Live Server.';
  canvas.parentElement.append(message);
  modelReady = true;
  if (introFinished) finishIntro();
});

const dustGeo = new THREE.BufferGeometry(), dust = [];
for (let i = 0; i < 130; i++) dust.push((Math.random() - .5) * 2.5, (Math.random() - .5) * 3.5, (Math.random() - .5) * 1.6);
dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(dust, 3));
const dustCloud = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#f6c3dc', size: .014, transparent: true, opacity: .55, depthWrite: false }));
scene.add(dustCloud);

let targetX = 0, targetY = 0, dragging = false, lastX = 0, lastY = 0;
canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => {
  if (!dragging) return;
  targetY += (e.clientX - lastX) * .009; targetX += (e.clientY - lastY) * .007;
  targetX = THREE.MathUtils.clamp(targetX, -.8, .8); lastX = e.clientX; lastY = e.clientY;
});
canvas.addEventListener('pointerup', () => dragging = false);
canvas.addEventListener('pointercancel', () => dragging = false);

function resize() {
  const rect = canvas.getBoundingClientRect(); if (!rect.width || !rect.height) return;
  renderer.setSize(rect.width, rect.height, false); camera.aspect = rect.width / rect.height;
  camera.position.z = rect.height / rect.width > 1.5 ? 6.2 : 5.1; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvas); resize();
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate); const now = clock.getElapsedTime();
  bouquet.rotation.y += (targetY - bouquet.rotation.y) * .045;
  bouquet.rotation.x += (targetX - bouquet.rotation.x) * .045;
  bouquet.rotation.z = Math.sin(now * .48) * .012;
  bouquet.position.y = Math.sin(now * .7) * .018;
  dustCloud.rotation.y = now * .025;
  renderer.render(scene, camera);
}
animate();

button.addEventListener('click', () => {
  const open = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!open)); letter.hidden = open;
  button.querySelector('span:first-child').textContent = open ? '♡' : '♥';
});
