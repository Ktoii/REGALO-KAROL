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
}, undefined, error => {
  console.error('No se pudo cargar el modelo 3D de los lirios.', error);
  const message = document.createElement('div');
  message.className = 'garden-error';
  message.textContent = 'No se pudo cargar el ramo 3D. Abre el regalo con Live Server.';
  canvas.parentElement.append(message);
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

const button = document.querySelector('#letterButton'), letter = document.querySelector('#letter');
button.addEventListener('click', () => {
  const open = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!open)); letter.hidden = open;
  button.querySelector('span:first-child').textContent = open ? '♡' : '♥';
});
