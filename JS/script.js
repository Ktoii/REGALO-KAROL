import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const canvas = document.querySelector('#garden');
const scene = new THREE.Scene();
scene.background = null;
scene.fog = new THREE.Fog('#09050a', 5, 12);
const camera = new THREE.PerspectiveCamera(34, 1, .1, 30);
camera.position.set(0, 0, 6.2);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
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
  stageStatus.textContent = 'Los lirios han florecido. Puedes girar el ramo y descubrir el regalo.';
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
function drawBud(x, y, size, amount) {
  if (amount <= 0) return;
  const ctx = introContext;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.12);
  const length = size * .36 * amount, width = size * .13 * amount;
  ctx.beginPath(); ctx.moveTo(0, width * .55);
  ctx.bezierCurveTo(-width * 1.2, -length * .26, -width * .78, -length, 0, -length);
  ctx.bezierCurveTo(width * .88, -length * .82, width * 1.12, -length * .3, 0, width * .55);
  const fill = ctx.createLinearGradient(-width, 0, width, -length);
  fill.addColorStop(0, '#7e3d77'); fill.addColorStop(.45, '#d57caf'); fill.addColorStop(.8, '#ffe0eb'); fill.addColorStop(1, '#fff8f2');
  ctx.fillStyle = fill; ctx.shadowColor = '#e695c4'; ctx.shadowBlur = size * .035; ctx.fill(); ctx.shadowBlur = 0;
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(0, width * .5); ctx.quadraticCurveTo(side * width * .7, -length * .12, side * width * 1.5, -length * .05);
    ctx.quadraticCurveTo(side * width * .7, length * .08, 0, width * .5); ctx.fillStyle = '#57956d'; ctx.fill();
  }
  ctx.restore();
}
function drawBlossom(cx, cy, size, progress, phase) {
  if (progress <= 0) return;
  const ctx = introContext;
  const growth = .26 + .74 * progress;
  const petalOrder = [0, 2, 4, 1, 3, 5];
  for (const petal of petalOrder) {
    const angle = -Math.PI / 2 + petal * Math.PI / 3 + phase + Math.sin(petal * 7.2 + phase) * .085;
    const length = size * growth * (petal % 2 ? .88 : 1.04) * (1 + .035 * Math.sin(petal * 4.1));
    const width = size * (petal % 2 ? .18 : .235) * growth * (1 + .07 * Math.cos(petal * 5));
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
    const sway = Math.sin(phase * 5 + petal) * size * .018;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(length * .20, -width * .40, length * .56, -width * 1.10, length * .84, -width * .53);
    ctx.bezierCurveTo(length * 1.08, -width * .18, length * 1.10, width * .18, length * .88, width * .46);
    ctx.bezierCurveTo(length * .56, width * 1.02, length * .20, width * .43, 0, 0);
    ctx.closePath();
    const petalFill = ctx.createLinearGradient(0, -width, length, width);
    petalFill.addColorStop(0, '#fff7f3'); petalFill.addColorStop(.28, '#f8d3e2');
    petalFill.addColorStop(.67, '#ef9ec5'); petalFill.addColorStop(.92, '#d967a0'); petalFill.addColorStop(1, '#ac4d83');
    ctx.shadowColor = '#ed83bb'; ctx.shadowBlur = size * .09;
    ctx.fillStyle = petalFill; ctx.fill();
    ctx.shadowBlur = 0; ctx.lineWidth = Math.max(1, size * .012); ctx.strokeStyle = '#ffdcedaa'; ctx.stroke();

    // A darker underside and fine curled rim give the tip more depth.
    ctx.beginPath(); ctx.moveTo(length * .69, -width * .43);
    ctx.quadraticCurveTo(length * .91, -width * .34, length * 1.02, -width * .02);
    ctx.quadraticCurveTo(length * .91, width * .20, length * .74, width * .40);
    ctx.lineWidth = Math.max(1.2, size * .018); ctx.strokeStyle = '#9d4f7a88'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(length * .78, -width * .36);
    ctx.quadraticCurveTo(length * .98, -width * .13, length * .94, width * .14);
    ctx.lineWidth = Math.max(.8, size * .009); ctx.strokeStyle = '#fff3f5bb'; ctx.stroke();

    // A raised midrib, fine side veins and freckles keep the petal from reading as a flat wedge.
    const vein = ctx.createLinearGradient(0, 0, length * .92, sway);
    vein.addColorStop(0, '#fff9f0dd'); vein.addColorStop(.45, '#fff1f7a8'); vein.addColorStop(1, '#a9457b33');
    ctx.beginPath(); ctx.moveTo(length * .04, 0); ctx.quadraticCurveTo(length * .46, sway, length * .90, sway * .35);
    ctx.lineWidth = Math.max(.8, size * .009); ctx.strokeStyle = vein; ctx.stroke();
    for (let v = 0; v < 4; v++) {
      const t = .2 + v * .14;
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(length * t, 0);
        ctx.quadraticCurveTo(length * (t + .07), side * width * .2, length * (t + .13), side * width * .34);
        ctx.lineWidth = Math.max(.55, size * .006); ctx.strokeStyle = '#fff5f777'; ctx.stroke();
      }
    }
    for (let spot = 0; spot < 12; spot++) {
      const s = .11 + ((spot * 37 + petal * 11) % 39) / 100;
      const side = Math.sin(spot * 12.7 + petal * 3.1) * width * (.2 + s * .35);
      ctx.beginPath(); ctx.ellipse(length * s, side, Math.max(.7, size * .009), Math.max(1, size * .014), .2, 0, Math.PI * 2);
      ctx.fillStyle = spot % 3 ? '#8d3c68bb' : '#b24d7cbb'; ctx.fill();
    }
    // Tiny braille-like highlights preserve the dotted language of the Python piece.
    for (let x = .18; x < .76; x += .13) {
      const y = Math.sin(x * 16 + petal) * width * .25;
      drawDot(length * x, y, '#fff1f8', .72, Math.max(.7, size * .009));
    }
    ctx.restore();
  }
  // Green sepals cradle the bloom at its base.
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5 + phase;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(size * .09, -size * .07, size * .18, 0);
    ctx.quadraticCurveTo(size * .10, size * .035, 0, 0); ctx.fillStyle = '#57956d'; ctx.fill(); ctx.restore();
  }
  // Golden filaments rise above the petals with rounded anthers.
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * Math.PI * .4 + phase * .35;
    const reach = size * (.30 + (i % 2) * .08);
    const ex = cx + Math.cos(a) * reach, ey = cy + Math.sin(a) * reach;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + Math.cos(a) * reach * .62, cy + Math.sin(a) * reach * .62 - size * .06, ex, ey);
    ctx.strokeStyle = '#e5b76d'; ctx.lineWidth = Math.max(1, size * .012); ctx.stroke();
    const anther = ctx.createRadialGradient(ex - 1, ey - 1, .5, ex, ey, Math.max(3, size * .035));
    anther.addColorStop(0, '#fff0aa'); anther.addColorStop(.55, '#d99d4e'); anther.addColorStop(1, '#87564d');
    ctx.fillStyle = anther; ctx.beginPath(); ctx.ellipse(ex, ey, Math.max(2.5, size * .034), Math.max(4, size * .06), a, 0, Math.PI * 2); ctx.fill();
  }
  const heart = ctx.createRadialGradient(cx - size * .02, cy - size * .02, 1, cx, cy, size * .14);
  heart.addColorStop(0, '#fff8d4'); heart.addColorStop(.45, '#efcf98'); heart.addColorStop(1, '#c77e8c');
  ctx.fillStyle = heart; ctx.beginPath(); ctx.arc(cx, cy, size * .105, 0, Math.PI * 2); ctx.fill();
}
function drawButterfly(x, y, time, alpha) {
  const ctx = introContext;
  const flap = .58 + .42 * Math.abs(Math.sin(time * 10));
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(time * 2.1) * .12); ctx.scale(.78, .78);
  ctx.globalAlpha = alpha;
  for (const side of [-1, 1]) {
    ctx.save(); ctx.scale(side, flap);
    const wing = ctx.createLinearGradient(1, -13, 27, 12);
    wing.addColorStop(0, '#17295a'); wing.addColorStop(.42, '#2869a5'); wing.addColorStop(.78, '#4eb7cd'); wing.addColorStop(1, '#d3ecdd');
    ctx.beginPath(); ctx.moveTo(1, -2);
    ctx.bezierCurveTo(5, -15, 20, -24, 29, -13);
    ctx.bezierCurveTo(35, -4, 23, 7, 4, 5); ctx.closePath();
    ctx.fillStyle = wing; ctx.strokeStyle = '#15264a'; ctx.lineWidth = 1.7; ctx.fill(); ctx.stroke();
    const lower = ctx.createLinearGradient(2, 2, 20, 18);
    lower.addColorStop(0, '#234b86'); lower.addColorStop(.65, '#3a96b8'); lower.addColorStop(1, '#e4bd77');
    ctx.beginPath(); ctx.moveTo(2, 2); ctx.bezierCurveTo(9, 3, 19, 7, 20, 14);
    ctx.bezierCurveTo(17, 22, 8, 18, 3, 7); ctx.closePath();
    ctx.fillStyle = lower; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c9e8eaaa'; ctx.lineWidth = .75;
    for (let vein = 0; vein < 3; vein++) {
      ctx.beginPath(); ctx.moveTo(3, 0); ctx.quadraticCurveTo(12, -5 + vein * 4, 27 - vein * 3, -13 + vein * 4); ctx.stroke();
    }
    ctx.fillStyle = '#f2c779'; ctx.beginPath(); ctx.arc(21, 3, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Dark thorax, segmented abdomen and curled antennae make the insect readable at a glance.
  ctx.fillStyle = '#16213d'; ctx.beginPath(); ctx.ellipse(0, 1, 2.7, 8.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8c9a8'; ctx.beginPath(); ctx.arc(0, -7, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1a2543'; ctx.lineWidth = 1;
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 1.3, -8); ctx.quadraticCurveTo(side * 5, -16, side * 9, -13); ctx.stroke();
  }
  ctx.restore();
}

function drawStem(start, control, end, progress, width = 3) {
  if (progress <= 0) return;
  const inv = 1 - progress;
  const tip = {
    x: inv * inv * start.x + 2 * inv * progress * control.x + progress * progress * end.x,
    y: inv * inv * start.y + 2 * inv * progress * control.y + progress * progress * end.y
  };
  const bend = { x: start.x + (control.x - start.x) * progress, y: start.y + (control.y - start.y) * progress };
  const ctx = introContext;
  ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.quadraticCurveTo(bend.x, bend.y, tip.x, tip.y);
  const stemColor = ctx.createLinearGradient(start.x - width, start.y, start.x + width, tip.y);
  stemColor.addColorStop(0, '#335c43'); stemColor.addColorStop(.45, '#76b67b'); stemColor.addColorStop(1, '#b7e29a');
  ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.strokeStyle = stemColor;
  ctx.shadowColor = '#85d596'; ctx.shadowBlur = 5; ctx.stroke(); ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.moveTo(start.x - .7, start.y); ctx.quadraticCurveTo(bend.x - .7, bend.y, tip.x - .7, tip.y);
  ctx.lineWidth = Math.max(.65, width * .2); ctx.strokeStyle = '#d0f0b988'; ctx.stroke();
}

function drawLeaf(start, control, end, width) {
  if (width < .6) return;
  const ctx = introContext;
  const dx = end.x - start.x, dy = end.y - start.y, len = Math.hypot(dx, dy) || 1;
  const px = -dy / len, py = dx / len;
  const tip = { x: start.x + dx * .62, y: start.y + dy * .62 };
  ctx.beginPath(); ctx.moveTo(start.x, start.y);
  ctx.quadraticCurveTo(control.x + px * width, control.y + py * width, tip.x, tip.y);
  ctx.quadraticCurveTo(control.x - px * width * .65, control.y - py * width * .65, start.x, start.y);
  const leafFill = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
  leafFill.addColorStop(0, '#315c43'); leafFill.addColorStop(.5, '#66aa72'); leafFill.addColorStop(1, '#c4e99d');
  ctx.fillStyle = leafFill; ctx.shadowColor = '#78bd80'; ctx.shadowBlur = 3; ctx.fill(); ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y);
  ctx.strokeStyle = '#c5e9a7bb'; ctx.lineWidth = .8; ctx.stroke();
}

function drawNightGarden(w, h, time) {
  const ctx = introContext, unit = Math.min(w, h);
  // A crescent with a soft lavender rim and a few low-contrast craters.
  const mx = w * .82, my = h * .18, radius = unit * .066;
  const moonGlow = ctx.createRadialGradient(mx, my, radius * .2, mx, my, radius * 2.5);
  moonGlow.addColorStop(0, '#cbd5ff27'); moonGlow.addColorStop(.45, '#aaa9ff16'); moonGlow.addColorStop(1, '#8c80d900');
  ctx.fillStyle = moonGlow; ctx.beginPath(); ctx.arc(mx, my, radius * 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx, my, radius, 0, Math.PI * 2);
  const moonLight = ctx.createLinearGradient(mx - radius, my - radius, mx + radius, my + radius);
  moonLight.addColorStop(0, '#f7f0d3'); moonLight.addColorStop(.55, '#d8d5f8'); moonLight.addColorStop(1, '#a7b7e8');
  ctx.fillStyle = moonLight; ctx.shadowColor = '#bec7ff'; ctx.shadowBlur = 14; ctx.fill('evenodd'); ctx.shadowBlur = 0;
  ctx.fillStyle = '#988fbb32';
  for (const crater of [[-.36, -.25, .09], [-.19, .31, .055], [-.48, .12, .045]]) {
    ctx.beginPath(); ctx.arc(mx + crater[0] * radius, my + crater[1] * radius, crater[2] * radius, 0, Math.PI * 2); ctx.fill();
  }
  // Pinpoint stars with a few four-point glints in the open sky.
  for (let i = 0; i < 62; i++) {
    const x = w * (.055 + ((i * 53 + 17) % 89) / 100);
    const y = h * (.055 + ((i * 31 + 9) % 74) / 100);
    if (Math.hypot(x - mx, y - my) < radius * 1.45) continue;
    const twinkle = .24 + .56 * (.5 + .5 * Math.sin(time * (1.2 + (i % 4) * .3) + i * 1.71));
    const r = i % 11 === 0 ? 2 : .85;
    drawDot(x, y, i % 3 ? '#d6dcff' : '#ffe7c1', twinkle, r);
    if (i % 11 === 0) {
      ctx.globalAlpha = twinkle * .75; ctx.strokeStyle = '#e9e1ff'; ctx.lineWidth = .8;
      ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  // A low, layered grass bank gives the stems a place to grow from.
  const horizon = h * .875;
  const bank = ctx.createLinearGradient(0, horizon, 0, h);
  bank.addColorStop(0, '#1a2b27'); bank.addColorStop(.18, '#101b19'); bank.addColorStop(1, '#090c0d');
  ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, horizon + unit * .015);
  ctx.quadraticCurveTo(w * .24, horizon - unit * .015, w * .48, horizon + unit * .008);
  ctx.quadraticCurveTo(w * .72, horizon + unit * .025, w, horizon - unit * .008);
  ctx.lineTo(w, h); ctx.closePath(); ctx.fillStyle = bank; ctx.fill();
  for (let i = 0; i < 94; i++) {
    const x = (i * 47 % 101) / 101 * w;
    const baseY = horizon + ((i * 23) % 22) / 100 * unit;
    const height = unit * (.025 + ((i * 17) % 34) / 1000);
    const lean = Math.sin(i * 2.3 + time * .7) * unit * .014;
    ctx.beginPath(); ctx.moveTo(x, baseY); ctx.quadraticCurveTo(x + lean * .4, baseY - height * .65, x + lean, baseY - height);
    ctx.strokeStyle = i % 4 ? '#4f8a66aa' : '#89ac78bb'; ctx.lineWidth = i % 5 === 0 ? 2 : 1.1; ctx.lineCap = 'round'; ctx.stroke();
  }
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
  drawNightGarden(w, h, time);
  const base = { x: w * .5, y: h * .86 };
  const flowers = [
    { x: w * .5, y: h * .48, scale: unit * .105, delay: .45 },
    { x: w * .27, y: h * .61, scale: unit * .078, delay: .8 },
    { x: w * .73, y: h * .61, scale: unit * .078, delay: 1.0 },
    { x: w * .39, y: h * .73, scale: unit * .048, delay: 1.25 },
    { x: w * .61, y: h * .73, scale: unit * .048, delay: 1.42 }
  ];
  for (const [index, flower] of flowers.entries()) {
    const stemProgress = smooth((time - flower.delay) / 2.15);
    const start = { x: base.x + (flower.x - base.x) * .3, y: base.y };
    const control = { x: (start.x + flower.x) / 2 + (index - 1) * unit * .04, y: (start.y + flower.y) / 2 };
    drawStem(start, control, { x: flower.x, y: flower.y }, stemProgress, Math.max(2, unit * .005));
    dotCurve(start, control, { x: flower.x, y: flower.y }, stemProgress, '#91d49a', index * 2, .75);
    for (let leaf = 0; leaf < 3; leaf++) {
      const appear = smooth((time - flower.delay - .6 - leaf * .34) / .75) * stemProgress;
      const t = .34 + leaf * .19, lx = start.x + (flower.x - start.x) * t, ly = start.y + (flower.y - start.y) * t;
      const side = (leaf + index) % 2 ? -1 : 1;
      const end = { x: lx + side * unit * .11 * appear, y: ly - unit * .025 * appear };
      const leafStart = { x: lx, y: ly };
      const leafControl = { x: lx + side * unit * .07 * appear, y: ly - unit * .07 * appear };
      drawLeaf(leafStart, leafControl, end, unit * .022 * appear);
      dotCurve(leafStart, leafControl, end, 1, '#c0eaa4', leaf * 3 + index, appear * .6);
    }
    const bloom = smooth((time - 2.35 - flower.delay * .35) / 1.75);
    drawBud(flower.x, flower.y, flower.scale, smooth((time - flower.delay * .3) / 1.4) * (1 - bloom));
    drawBlossom(flower.x, flower.y, flower.scale, bloom, index * .16);
  }
  const butterflyProgress = smooth((time - .18) / 1.9);
  const butterflyX = THREE.MathUtils.lerp(w * 1.04, w * .53, butterflyProgress);
  const butterflyY = h * (.48 - Math.sin(butterflyProgress * Math.PI) * .17) + Math.sin(time * 5) * 4;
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
for (const [x, y, size] of [[-.88, .02, 1.3], [0, .42, 1.65], [.88, .02, 1.3], [-.48, -.48, .9], [.48, -.48, .9]]) {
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
    { height: 1.62, x: .88, y: -1.43, z: -.18, rz: .15, ry: -.45 },
    { height: 1.12, x: -.43, y: -1.55, z: .28, rz: -.22, ry: .12 },
    { height: 1.12, x: .43, y: -1.55, z: .3, rz: .22, ry: -.16 }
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

