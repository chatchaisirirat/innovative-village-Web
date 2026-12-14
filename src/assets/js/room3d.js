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
  const DPR = window.devicePixelRatio || 1;
  // MSAA only on low-density screens; dense screens are sharp enough without it
  const renderer = new THREE.WebGLRenderer({ antialias: DPR < 1.5, alpha: false, powerPreference: 'high-performance' });
  // full quality when still, lighter while the visitor drags (adaptive, see below)
  const STILL_PR = Math.min(DPR, 1.5);
  let movePR = Math.min(DPR, 1);
  renderer.setPixelRatio(STILL_PR);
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

  let roof = null, running = false, raf = 0, moving = false, idleT = 0, slow = 0, last = 0;
  // render on demand: nothing is drawn while the view is still
  function frame(t) {
    raf = 0;
    if (!running) return;
    const changed = controls.update();       // damping keeps returning true until it settles
    renderer.render(scene, camera);
    if (moving && last) {                    // drop resolution further if frames are slow
      const dt = t - last;
      slow = dt > 34 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 8 && movePR > 0.6) { movePR = Math.max(0.6, movePR - 0.2); renderer.setPixelRatio(movePR); slow = 0; }
    }
    last = t;
    if (changed || moving) raf = requestAnimationFrame(frame);
  }
  function draw() { if (running && !raf) raf = requestAnimationFrame(frame); }
  controls.addEventListener('start', () => {
    clearTimeout(idleT); moving = true; last = 0;
    if (renderer.getPixelRatio() !== movePR) renderer.setPixelRatio(movePR);
    draw();
  });
  controls.addEventListener('end', () => {
    moving = false;
    clearTimeout(idleT);
    idleT = setTimeout(() => { renderer.setPixelRatio(STILL_PR); draw(); }, 250);   // sharp again once settled
  });
  controls.addEventListener('change', draw);
  function size() {
    const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    draw();
  }
  const ro = new ResizeObserver(size); ro.observe(stage);
  function start() { if (!running) { running = true; size(); draw(); } }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }

  status.hidden = false; status.textContent = 'กำลังโหลดโมเดล 3D…';
  function onLoad(gltf) {
    const root = gltf.scene; scene.add(root);
    roof = root.getObjectByName('roof');
    if (roof) roof.visible = false;
    root.traverse((o) => {
      if (o.isMesh && o.material && o.material.transparent) o.renderOrder = 2;
      o.matrixAutoUpdate = false; o.updateMatrix();   // the room never moves
    });
    root.updateMatrixWorld(true);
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
    toggleRoof() { if (roof) { roof.visible = !roof.visible; roof.updateMatrixWorld(true); } draw(); return roof ? roof.visible : false; },
  };
}
