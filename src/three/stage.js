// The 3D scene: renderer, lights, camera, drag-to-turn, colourway switching.
// React talks to it through the small object that createStage() returns.

import * as THREE from "three";
import { COLORWAYS } from "../config.js";
import { buildHoodie } from "./hoodie.js";
import markUrl from "../assets/nd_white.png";
import wordUrl from "../assets/wordmark_white.png";

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// The logos are white artwork on transparency. For the Bone hoodie we repaint
// them dark by drawing a colour through the artwork's shape.
function tint(img, color) {
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  if (color !== "#ffffff") {
    g.globalCompositeOperation = "source-in";
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function createStage(host, { onDrag }) {
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  // Light intensities are multiplied by PI because three r155+ changed units.
  const PI = Math.PI;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2824, 0.6 * PI));
  const lights = [
    [0xffffff, 1.15, [3, 5, 7]], // key, front right
    [0xbfc9ff, 0.35, [-6, 1, 4]], // cool fill, front left
    [0xffe1a6, 0.95, [-4, 4, -7]], // warm rim from behind
    [0xffffff, 0.75, [5, 2, -6]] // rim from behind
  ];
  lights.forEach(([color, intensity, pos]) => {
    const l = new THREE.DirectionalLight(color, intensity * PI);
    l.position.set(...pos);
    scene.add(l);
  });

  const { root, mats, logos } = buildHoodie();
  scene.add(root);

  // soft shadow blob under the hoodie
  const gc = document.createElement("canvas");
  gc.width = gc.height = 128;
  const gg = gc.getContext("2d");
  const grad = gg.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(0,0,0,0.55)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  gg.fillStyle = grad;
  gg.fillRect(0, 0, 128, 128);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 6),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthWrite: false })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -3.9;
  scene.add(floor);

  // colourways ---------------------------------------------------------------
  let current = "jet";
  let logoTextures = null;
  let disposed = false;

  function setColor(name) {
    current = name;
    const cw = COLORWAYS[name];
    mats.body.color.setHex(cw.body);
    mats.rib.color.setHex(cw.rib);
    mats.lining.color.setHex(cw.lining);
    mats.cord.color.setHex(cw.cord);
    if (logoTextures) {
      const set = name === "jet" ? logoTextures.light : logoTextures.dark;
      logos.chest.map = set.mark;
      logos.backMark.map = set.mark;
      logos.backWord.map = set.word;
      Object.values(logos).forEach((m) => {
        m.visible = true;
        m.needsUpdate = true;
      });
    }
  }
  setColor("jet");

  Promise.all([loadImage(markUrl), loadImage(wordUrl)]).then(([mark, word]) => {
    if (disposed) return;
    logoTextures = {
      light: { mark: tint(mark, "#ffffff"), word: tint(word, "#ffffff") },
      dark: { mark: tint(mark, "#141414"), word: tint(word, "#141414") }
    };
    setColor(current);
  });

  // sizing: fit the hoodie into the frame at any shape -----------------------
  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tanHalf = Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max(5.2 / (2 * tanHalf), 6.4 / (2 * tanHalf * camera.aspect)) * 1.12;
    camera.position.set(0, 0.15, distance);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  // turning: drag to spin, buttons snap to front or back, slow drift when idle
  let rot = -0.5;
  let velocity = 0;
  let target = null;
  let dragging = false;
  let lastX = 0;
  let lastTime = performance.now();
  let idleSince = performance.now();
  let raf = 0;

  const el = renderer.domElement;
  el.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    velocity = 0;
    target = null;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* some browsers refuse */
    }
    onDrag();
  });
  el.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    rot += dx * 0.009;
    velocity = dx * 0.009;
  });
  const release = () => {
    dragging = false;
    idleSince = performance.now();
  };
  el.addEventListener("pointerup", release);
  el.addEventListener("pointercancel", release);

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - lastTime) / 1000);
    lastTime = t;
    if (!dragging) {
      if (target !== null) {
        const d = ((((target - rot + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
        rot += d * Math.min(1, dt * 6);
      } else {
        rot += velocity;
        velocity *= 0.94;
        if (!reduced && t - idleSince > 2200) rot += dt * 0.3;
      }
    }
    root.rotation.y = rot;
    root.position.y = reduced ? 0 : Math.sin(t / 1400) * 0.06;
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);

  return {
    setColor,
    setView(view) {
      target = view === "back" ? Math.PI : 0;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      scene.traverse((obj) => {
        obj.geometry?.dispose?.();
      });
      renderer.dispose();
      el.remove();
    }
  };
}
