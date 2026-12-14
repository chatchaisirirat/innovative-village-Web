/* A3–A4 3D room viewer (three.js r160 from jsDelivr, loaded only when opened).
   Model: assets/models/a3a4.glb.js — converted from the Blender scene; nodes "room" and "roof". */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js/+esm';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js/+esm';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js/+esm';

export function mountRoom3D(host, opts) {
  opts = opts || {};
  const stage = host.querySelector('.r3d-stage');
  const status = host.querySelector('.r3d-status');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xecebe9);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a66, 0.6));
  const sun = new THREE.DirectionalLight(0xfff1dc, 1.4); sun.position.set(4, 8, 5); scene.add(sun);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 200);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minDistance = 1.5; controls.maxDistance = 22;
  const HOME = { pos: new THREE.Vector3(5.0, 5.6, 6.6), target: new THREE.Vector3(0, 0.7, 0) };
  function home() { camera.position.copy(HOME.pos); controls.target.copy(HOME.target); controls.update(); }
  home();

  let roof = null, running = false, raf = 0;
  function draw() { renderer.render(scene, camera); }
  controls.addEventListener('change', draw);
  function size() {
    const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
    // fixed pixel budget: a big viewer keeps the same GPU cost as a small one (set once per resize, never mid-drag)
    const pr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1.4e6 / (w * h)));
    renderer.setPixelRatio(Math.max(pr, 0.75));
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    draw();
  }
  const ro = new ResizeObserver(size); ro.observe(stage); size();
  function loop() { raf = requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera); }
  function start() { if (!running) { running = true; size(); loop(); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  status.hidden = false; status.textContent = 'กำลังโหลดโมเดล 3D…';
  function onLoad(gltf) {
    const root = gltf.scene; scene.add(root);
    roof = root.getObjectByName('roof');
    if (roof) roof.visible = false;
    root.traverse((o) => { if (o.isMesh && o.material && o.material.transparent) o.renderOrder = 2; });
    status.hidden = true;
    host.classList.add('r3d-ready');
    let meshes = 0, tris = 0;
    root.traverse((o) => { if (o.isMesh) { meshes++; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } });
    const gl = renderer.getContext();
    host.dataset.r3dInfo = meshes + ' meshes, ' + Math.round(tris) + ' tris, webgl ' + (gl ? 'ok' : 'none');
    draw();
  }
  function fail() { status.textContent = 'โหลดโมเดล 3D ไม่สำเร็จ ลองรีเฟรชหน้าอีกครั้ง'; }
  // the model ships as a JS module (base64 GLB), so loading needs no fetch()
  import(opts.src || '../models/a3a4.glb.js').then((m) => {
    status.textContent = 'กำลังเตรียมโมเดล 3D…';
    const bin = Uint8Array.from(atob(m.default), (c) => c.charCodeAt(0)).buffer;
    new GLTFLoader().parse(bin, '', onLoad, fail);
  }).catch(fail);

  start();
  return {
    start, stop, home() { home(); draw(); },
    toggleRoof() { if (roof) roof.visible = !roof.visible; draw(); return roof ? roof.visible : false; },
  };
}
