// Builds the hoodie from flat shapes that are extruded and bevelled.
// Units are the same as the tech pack drawing (roughly centimetres), scaled
// down at the end. To change the shape, edit the point lists below.

import * as THREE from "three";

// A polygon with softened corners.
function roundedShape(pts, r) {
  const n = pts.length;
  const s = new THREE.Shape();
  const P = (i) => pts[(i + n) % n];
  const corner = (i) => {
    const p = P(i), a = P(i - 1), b = P(i + 1);
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]);
    const db = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ra = Math.min(r, da / 2.2);
    const rb = Math.min(r, db / 2.2);
    return {
      p,
      s: [p[0] + ((a[0] - p[0]) * ra) / da, p[1] + ((a[1] - p[1]) * ra) / da],
      e: [p[0] + ((b[0] - p[0]) * rb) / db, p[1] + ((b[1] - p[1]) * rb) / db]
    };
  };
  const c0 = corner(0);
  s.moveTo(c0.e[0], c0.e[1]);
  for (let i = 1; i <= n; i++) {
    const c = corner(i % n);
    s.lineTo(c.s[0], c.s[1]);
    s.quadraticCurveTo(c.p[0], c.p[1], c.e[0], c.e[1]);
  }
  s.closePath();
  return s;
}

function slab(shape, depth, bevel, material, z = 0) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 6,
    curveSegments: 18
  });
  geo.translate(0, 0, -depth / 2 + z);
  return new THREE.Mesh(geo, material);
}

// Small noise textures that fake the grain of knit fabric and the ridges of rib.
function fabricTexture(kind) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#808080";
  g.fillRect(0, 0, 128, 128);
  if (kind === "rib") {
    for (let x = 0; x < 128; x += 8) {
      g.fillStyle = "#b4b4b4";
      g.fillRect(x, 0, 4, 128);
      g.fillStyle = "#555555";
      g.fillRect(x + 4, 0, 4, 128);
    }
  } else {
    for (let y = 0; y < 128; y += 4) {
      for (let x = 0; x < 128; x += 4) {
        const v = ((x + y) / 4) % 2 ? 146 : 112;
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, y, 4, 4);
      }
    }
  }
  const img = g.getImageData(0, 0, 128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 26;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(0.45, 0.45);
  return t;
}

// Sleeve and cuff outlines for one side (sx = -1 left, +1 right).
function sleeveParts(sx) {
  const Q = [sx * 84, 134];
  const d = [sx * 0.42, -0.91];
  const p = [sx * 0.91, 0.42];
  const M = [Q[0] + 118 * d[0], Q[1] + 118 * d[1]];
  const E = [Q[0] + 136 * d[0], Q[1] + 136 * d[1]];
  const to = [M[0] + 12 * p[0], M[1] + 12 * p[1]];
  const ti = [M[0] - 12 * p[0], M[1] - 12 * p[1]];
  const eo = [E[0] + 12 * p[0], E[1] + 12 * p[1]];
  const ei = [E[0] - 12 * p[0], E[1] - 12 * p[1]];
  return { sleeve: [[sx * 98, 150], to, ti, [sx * 70, 118]], cuff: [to, ti, ei, eo] };
}

function hoodOpening() {
  const o = new THREE.Path();
  o.moveTo(-28, 154);
  o.bezierCurveTo(-31, 188, -21, 220, 0, 222);
  o.bezierCurveTo(21, 220, 31, 188, 28, 154);
  o.bezierCurveTo(15, 143, -15, 143, -28, 154);
  return o;
}

export function buildHoodie() {
  const knit = fabricTexture("knit");
  const ribTex = fabricTexture("rib");
  const fabric = (tex, scale) =>
    new THREE.MeshStandardMaterial({ color: 0x1b1b1a, roughness: 0.9, metalness: 0, bumpMap: tex, bumpScale: scale });

  const mats = {
    body: fabric(knit, 1.2),
    rib: fabric(ribTex, 1.6),
    lining: new THREE.MeshStandardMaterial({ color: 0x060606, roughness: 1 }),
    cord: new THREE.MeshStandardMaterial({ color: 0xf1f1f1, roughness: 0.7 }),
    tip: new THREE.MeshStandardMaterial({ color: 0x9a9a9a, roughness: 0.35, metalness: 0.8 })
  };

  const hoodie = new THREE.Group();

  // torso (includes the dropped shoulder), sleeves, cuffs, waistband
  hoodie.add(
    slab(roundedShape([[-66, 20], [66, 20], [70, 118], [98, 150], [38, 158], [-38, 158], [-98, 150], [-70, 118]], 7), 30, 4, mats.body)
  );
  [-1, 1].forEach((sx) => {
    const sp = sleeveParts(sx);
    hoodie.add(slab(roundedShape(sp.sleeve, 5), 22, 4, mats.body));
    hoodie.add(slab(roundedShape(sp.cuff, 3), 18, 3, mats.rib));
  });
  hoodie.add(slab(roundedShape([[-67, 0], [67, 0], [67, 21], [-67, 21]], 4), 32, 3, mats.rib));

  // hood: shell, raised lip around the opening, dark lining inside
  const hoodShape = new THREE.Shape();
  hoodShape.moveTo(-40, 150);
  hoodShape.bezierCurveTo(-48, 190, -38, 238, 0, 240);
  hoodShape.bezierCurveTo(38, 238, 48, 190, 40, 150);
  hoodShape.bezierCurveTo(22, 140, -22, 140, -40, 150);
  hoodie.add(slab(hoodShape, 40, 5, mats.body, 2));

  const ring = new THREE.Shape();
  ring.moveTo(-36, 152);
  ring.bezierCurveTo(-39, 192, -27, 230, 0, 232);
  ring.bezierCurveTo(27, 230, 39, 192, 36, 152);
  ring.bezierCurveTo(18, 138, -18, 138, -36, 152);
  ring.holes.push(hoodOpening());
  hoodie.add(slab(ring, 4, 2.2, mats.body, 28));

  const lining = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(hoodOpening().getPoints(24))), mats.lining);
  lining.position.z = 27.4;
  hoodie.add(lining);

  // kangaroo pocket
  hoodie.add(
    slab(roundedShape([[-50, 22], [50, 22], [50, 48], [34, 72], [-34, 72], [-50, 48]], 6), 3, 1.6, mats.body, 16.8)
  );

  // drawcords with metal tips
  [-1, 1].forEach((sx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 15, 146, 28),
      new THREE.Vector3(sx * 19, 128, 23),
      new THREE.Vector3(sx * 13, 110, 21.5),
      new THREE.Vector3(sx * 17, 96, 21.5)
    ]);
    hoodie.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 1.5, 8, false), mats.cord));
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 9, 12), mats.tip);
    tip.position.set(sx * 17, 91.5, 21.5);
    hoodie.add(tip);
  });

  // logo planes. Textures are attached later, once the images have loaded.
  const logoPlane = (w, h, x, y, z, backSide) => {
    const material = new THREE.MeshStandardMaterial({
      transparent: true,
      roughness: 0.85,
      metalness: 0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      visible: false
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    mesh.position.set(x, y, z);
    if (backSide) mesh.rotation.y = Math.PI;
    hoodie.add(mesh);
    return material;
  };
  const logos = {
    chest: logoPlane(17.6, 15.2, 37.8, 127.6, 19.2, false), // wearer's left chest
    backMark: logoPlane(46.6, 40.4, 0, 115.8, -19.2, true),
    backWord: logoPlane(61.6, 10.2, 0, 83.8, -19.2, true)
  };

  // scale to scene units and centre vertically
  const SCALE = 0.03;
  hoodie.scale.setScalar(SCALE);
  hoodie.position.y = -120 * SCALE;
  const root = new THREE.Group();
  root.add(hoodie);

  return { root, mats, logos };
}
