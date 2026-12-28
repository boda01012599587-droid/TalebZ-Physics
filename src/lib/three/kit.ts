import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const TAU = Math.PI * 2;
// لغة الألوان: التيار برتقالي · المجال بنفسجي · القوة أخضر
export const C = { I: 0xff9f0a, B: 0x7a5cff, F: 0x0fbf8c, N: 0xff4f5e, S: 0x3d8bff, ink: 0x2a2633, copper: 0xdb8a4c };

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const X = V(1, 0, 0);
export const Y = V(0, 1, 0);
export const Z = V(0, 0, 1);

export const mat = {
  copper: () => new THREE.MeshStandardMaterial({ color: C.copper, metalness: 1, roughness: 0.26 }),
  steel: () => new THREE.MeshStandardMaterial({ color: 0xa9a6b8, metalness: 1, roughness: 0.32 }),
  gloss: (color: number) =>
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.18 }),
  glow: (color: number, opacity = 1) =>
    new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, toneMapped: false, depthWrite: opacity >= 1 }),
};

export class FnCurve extends THREE.Curve<THREE.Vector3> {
  fn: (t: number, o: THREE.Vector3) => THREE.Vector3;
  constructor(fn: (t: number, o: THREE.Vector3) => THREE.Vector3) {
    super();
    this.fn = fn;
  }
  getPoint(t: number, target: THREE.Vector3 = new THREE.Vector3()) {
    return this.fn(t, target);
  }
}

export function curveLine(curve: THREE.Curve<THREE.Vector3>, color: number, opacity: number, radius = 0.008, seg = 80, closed = false) {
  return new THREE.Mesh(new THREE.TubeGeometry(curve, seg, radius, 6, closed), mat.glow(color, opacity));
}

export function poleBox(color: number, w: number, h: number, d: number) {
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, 0.14), mat.gloss(color));
}

export function roundedBox(w: number, h: number, d: number, r: number, material: THREE.Material) {
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), material);
}

/** سهم سميك قابل للتحريك: set(from, dir, len) — len سالبة تعكس الاتجاه */
export function makeArrow(color: number, r = 0.045) {
  const group = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, roughness: 0.4 });
  const shaftGeo = new THREE.CylinderGeometry(r, r, 1, 16);
  shaftGeo.translate(0, 0.5, 0);
  const headLen = r * 6;
  const headGeo = new THREE.ConeGeometry(r * 2.7, headLen, 24);
  headGeo.translate(0, headLen / 2, 0);
  const shaft = new THREE.Mesh(shaftGeo, m);
  const head = new THREE.Mesh(headGeo, m);
  group.add(shaft, head);
  const d = V(0, 1, 0);
  const origin = V();
  let L = 0;
  return {
    group,
    set(from: THREE.Vector3, dir: THREE.Vector3, len: number) {
      L = Math.abs(len);
      group.visible = L > 0.06;
      if (!group.visible) return;
      d.copy(dir).normalize();
      if (len < 0) d.negate();
      origin.copy(from);
      group.position.copy(from);
      group.quaternion.setFromUnitVectors(Y, d);
      const s = Math.max(L - headLen, 0.001);
      shaft.scale.y = s;
      head.position.y = s;
    },
    tip(out: THREE.Vector3, pad = 0.2) {
      out.copy(origin).addScaledVector(d, L + pad);
      return group.visible;
    },
  };
}

/** جسيمات مضيئة تجري على منحنيات — speed بوحدة مسافة/ثانية */
export function makeFlow(curves: THREE.Curve<THREE.Vector3>[], perCurve: number, color: number, size = 0.045) {
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 12, 10), mat.glow(color), curves.length * perCurve);
  mesh.frustumCulled = false;
  const dummy = new THREE.Object3D();
  const p = V();
  let lens = curves.map((c) => c.getLength());
  const phases = curves.map(() => 0);
  return {
    mesh,
    refresh() {
      curves.forEach((c) => c.updateArcLengths());
      lens = curves.map((c) => c.getLength());
    },
    update(dt: number, speed: number, frac: number | number[] = 1) {
      let k = 0;
      curves.forEach((c, ci) => {
        let ph = (phases[ci] + (dt * speed) / Math.max(lens[ci], 0.001)) % 1;
        if (ph < 0) ph += 1;
        phases[ci] = ph;
        const f = Array.isArray(frac) ? frac[ci] : frac;
        const show = f <= 0 ? 0 : Math.max(1, Math.round(perCurve * Math.min(1, f)));
        for (let j = 0; j < perCurve; j++) {
          if (j < show) {
            c.getPointAt((j / show + ph) % 1, p);
            dummy.position.copy(p);
            dummy.scale.setScalar(1);
          } else {
            dummy.scale.setScalar(0.0001);
          }
          dummy.updateMatrix();
          mesh.setMatrixAt(k++, dummy.matrix);
        }
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/** سلك من مقاطع مستقيمة + مسار للجسيمات */
export function wirePoly(pts: THREE.Vector3[], radius: number, material: THREE.Material) {
  const group = new THREE.Group();
  const path = new THREE.CurvePath<THREE.Vector3>();
  const joint = new THREE.SphereGeometry(radius, 16, 12);
  for (let i = 0; i < pts.length; i++) {
    const j = new THREE.Mesh(joint, material);
    j.position.copy(pts[i]);
    group.add(j);
    if (i === pts.length - 1) break;
    const a = pts[i];
    const b = pts[i + 1];
    const len = a.distanceTo(b);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 16), material);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize());
    group.add(m);
    path.add(new THREE.LineCurve3(a.clone(), b.clone()));
  }
  return { group, path };
}

export function softShadow(size: number, y: number, opacity = 0.32) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const ctx = cv.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, `rgba(58,36,96,${opacity})`);
    g.addColorStop(1, "rgba(58,36,96,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, toneMapped: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  m.renderOrder = -1;
  return m;
}

export function disposeTree(obj: THREE.Object3D) {
  obj.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    const mm = m.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mm)) mm.forEach((x) => x.dispose());
    else if (mm) {
      const tex = (mm as THREE.MeshBasicMaterial).map;
      if (tex) tex.dispose();
      mm.dispose();
    }
  });
}
