import * as THREE from "three";
import type { Params, SceneKey } from "@/lib/content";
import { C, FnCurve, TAU, V, X, Y, Z, clamp, curveLine, disposeTree, makeArrow, makeFlow, mat, poleBox, roundedBox, wirePoly } from "./kit";

export type LabelTone = "F" | "B" | "I" | "N" | "S" | "ink";
export type LabelDef = { text: string; tone: LabelTone; at: (out: THREE.Vector3) => boolean };
export type SceneInstance = { update: (p: Params, t: number, dt: number) => void; labels: LabelDef[] };
export type SceneMeta = {
  build: (root: THREE.Group) => SceneInstance;
  cam: [number, number, number];
  target: [number, number, number];
  shadowY: number;
};

const tmp = V();
const rad = (d: number) => (d * Math.PI) / 180;
const sgn = (v: number) => (Math.abs(v) < 0.02 ? 0 : Math.sign(v));

/* ═════════ 1 · سلك مستقيم ═════════ */
function wire(root: THREE.Group): SceneInstance {
  root.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.4, 24), mat.copper()));
  const beads = makeFlow([new THREE.LineCurve3(V(0, -2.7, 0), V(0, 2.7, 0))], 12, C.I, 0.1);
  root.add(beads.mesh);

  const field = new THREE.Group();
  root.add(field);
  const curves: THREE.Curve<THREE.Vector3>[] = [];
  for (const y of [-1.5, 0, 1.5])
    for (const r of [0.55, 0.95, 1.4, 1.9, 2.45]) {
      const c = new FnCurve((t, o) => o.set(r * Math.cos(t * TAU), y, -r * Math.sin(t * TAU)));
      curves.push(c);
      field.add(curveLine(c, C.B, y === 0 ? 0.5 : 0.22, 0.008, 72, true));
    }
  const flow = makeFlow(curves, 6, C.B, 0.045);
  field.add(flow.mesh);

  const probe = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 20), mat.gloss(0xffffff));
  const dGeo = new THREE.CylinderGeometry(0.012, 0.012, 1, 8);
  dGeo.rotateZ(Math.PI / 2);
  const dLine = new THREE.Mesh(dGeo, mat.glow(C.ink, 0.5));
  const bArrow = makeArrow(C.B, 0.045);
  const iArrow = makeArrow(C.I, 0.05);
  root.add(probe, dLine, bArrow.group, iArrow.group);

  let s = 0;
  let r = 1;
  return {
    update(p, _t, dt) {
      s = sgn(p.I);
      beads.update(dt, p.I * 0.2);
      flow.update(dt, p.I * 0.13);
      field.visible = s !== 0;
      r = 0.3 + p.d * 0.11;
      probe.position.set(r, 0, 0);
      dLine.scale.x = r;
      dLine.position.x = r / 2;
      const B = (2e-7 * Math.abs(p.I)) / (p.d / 100);
      bArrow.set(probe.position, Z, -s * clamp(0.25 + B * 6000, 0.3, 1.5));
      iArrow.set(tmp.set(0.32, -0.8 * s, 0), Y, 1.6 * s);
    },
    labels: [
      { text: "I", tone: "I", at: (o) => iArrow.tip(o) },
      { text: "B", tone: "B", at: (o) => bArrow.tip(o) },
      { text: "d", tone: "ink", at: (o) => (o.set(r / 2, -0.22, 0), true) },
    ],
  };
}

/* ═════════ 2 · ملف دائري ═════════ */
function loop(root: THREE.Group): SceneInstance {
  const R = 1.3;
  const sub = new THREE.Group();
  root.add(sub);
  const order = [2, 1, 3, 0, 4];
  const rings = order.map((i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(R, 0.04, 12, 96), mat.copper());
    m.rotation.x = Math.PI / 2;
    m.position.y = (i - 2) * 0.09;
    sub.add(m);
    return m;
  });
  const beads = makeFlow([new FnCurve((t, o) => o.set(R * Math.cos(t * TAU), 0, -R * Math.sin(t * TAU)))], 12, C.I, 0.085);
  sub.add(beads.mesh);

  const field = new THREE.Group();
  sub.add(field);
  const curves: THREE.Curve<THREE.Vector3>[] = [new THREE.LineCurve3(V(0, -2.3, 0), V(0, 2.3, 0))];
  field.add(curveLine(curves[0], C.B, 0.5, 0.008, 4));
  for (let k = 0; k < 6; k++) {
    const phi = (k * Math.PI) / 3 + Math.PI / 6;
    const cx = Math.cos(phi);
    const cz = Math.sin(phi);
    for (const rho of [0.5, 0.9, 1.25]) {
      const cd = R + rho * 0.18;
      const c = new FnCurve((t, o) => {
        const q = cd - rho * Math.cos(t * TAU);
        return o.set(cx * q, rho * Math.sin(t * TAU), cz * q);
      });
      curves.push(c);
      field.add(curveLine(c, C.B, 0.26, 0.007, 64, true));
    }
  }
  const flow = makeFlow(curves, 5, C.B, 0.04);
  field.add(flow.mesh);
  const bArrow = makeArrow(C.B, 0.055);
  root.add(bArrow.group);

  let s = 0;
  let sc = 1;
  return {
    update(p, _t, dt) {
      s = sgn(p.I);
      sc = 0.82 + p.r * 0.02;
      sub.scale.setScalar(sc);
      const n = clamp(Math.ceil(p.N / 20), 1, 5);
      rings.forEach((m, i) => (m.visible = i < n));
      beads.update(dt, p.I * 0.3);
      field.visible = s !== 0;
      const B = (TAU * 1e-7 * p.N * Math.abs(p.I)) / (p.r / 100);
      flow.update(dt, s * (0.35 + Math.tanh(B * 300) * 1.3));
      bArrow.set(tmp.set(0, 0, 0), Y, s * (0.4 + 1.2 * Math.tanh(B * 400)));
    },
    labels: [
      { text: "B", tone: "B", at: (o) => bArrow.tip(o) },
      { text: "I", tone: "I", at: (o) => (o.set(R * sc + 0.25, 0.2, 0), s !== 0) },
      { text: "N", tone: "N", at: (o) => (o.set(0.45, 2.1 * s * sc, 0), s !== 0) },
      { text: "S", tone: "S", at: (o) => (o.set(0.45, -2.1 * s * sc, 0), s !== 0) },
    ],
  };
}

/* ═════════ 3 · ملف لولبي ═════════ */
function solenoid(root: THREE.Group): SceneInstance {
  const R = 0.6;
  let sub: THREE.Group | null = null;
  let field: THREE.Group | null = null;
  let flowB: ReturnType<typeof makeFlow> | null = null;
  let flowI: ReturnType<typeof makeFlow> | null = null;
  let turns = -1;
  let len = -1;
  let half = 1;
  let s = 0;

  function rebuild(nt: number, nl: number) {
    if (sub) {
      root.remove(sub);
      disposeTree(sub);
    }
    turns = nt;
    len = nl;
    half = len / 2;
    sub = new THREE.Group();
    root.add(sub);
    const helix = new FnCurve((t, o) => o.set(-half + len * t, R * Math.cos(TAU * turns * t), R * Math.sin(TAU * turns * t)));
    helix.arcLengthDivisions = turns * 40;
    sub.add(new THREE.Mesh(new THREE.TubeGeometry(helix, turns * 28, 0.045, 10, false), mat.copper()));
    flowI = makeFlow([helix], turns * 2, C.I, 0.08);
    sub.add(flowI.mesh);

    field = new THREE.Group();
    sub.add(field);
    const curves: THREE.Curve<THREE.Vector3>[] = [new THREE.LineCurve3(V(-half - 1.5, 0, 0), V(half + 1.5, 0, 0))];
    field.add(curveLine(curves[0], C.B, 0.5, 0.008, 4));
    for (let k = 0; k < 6; k++) {
      const psi = (k * Math.PI) / 3;
      const ey = Math.cos(psi);
      const ez = Math.sin(psi);
      for (const [ri, ro, ext] of [[0.22, 1.2, 0.7], [0.42, 1.85, 1.2]]) {
        const pts = [[-half, ri], [0, ri], [half, ri], [half + ext, ro * 0.55], [half * 0.5, ro], [-half * 0.5, ro], [-half - ext, ro * 0.55]]
          .map(([x, q]) => V(x, q * ey, q * ez));
        const c = new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.5);
        curves.push(c);
        field.add(curveLine(c, C.B, 0.24, 0.007, 120, true));
      }
    }
    flowB = makeFlow(curves, 9, C.B, 0.04);
    field.add(flowB.mesh);
  }

  return {
    update(p, _t, dt) {
      const nt = clamp(Math.round(p.N / 50), 4, 20);
      const nl = +(1.4 + Math.round(p.L / 5) * 5 * 0.045).toFixed(3);
      if (nt !== turns || nl !== len) rebuild(nt, nl);
      s = sgn(p.I);
      const B = (4 * Math.PI * 1e-7 * p.N * Math.abs(p.I)) / (p.L / 100);
      flowI?.update(dt, p.I * 0.45);
      flowB?.update(dt, s * (0.4 + Math.tanh(B * 120) * 1.6));
      if (field) field.visible = s !== 0;
    },
    labels: [
      { text: "N", tone: "N", at: (o) => (o.set(s * (half + 0.3), 0.95, 0), s !== 0) },
      { text: "S", tone: "S", at: (o) => (o.set(-s * (half + 0.3), 0.95, 0), s !== 0) },
      { text: "B", tone: "B", at: (o) => (o.set(s * (half + 1.6), 0.22, 0), s !== 0) },
      { text: "I", tone: "I", at: (o) => (o.set(-half * 0.4, -0.85, 0), s !== 0) },
    ],
  };
}

function fieldBetweenPoles(root: THREE.Group, xEdge: number, ys: number[], zs: number[]) {
  const curves: THREE.Curve<THREE.Vector3>[] = [];
  for (const y of ys)
    for (const z of zs) {
      const c = new THREE.LineCurve3(V(-xEdge, y, z), V(xEdge, y, z));
      curves.push(c);
      root.add(curveLine(c, C.B, 0.2, 0.007, 2));
    }
  const flow = makeFlow(curves, 5, C.B, 0.04);
  root.add(flow.mesh);
  return flow;
}

/* ═════════ 4 · القوة على سلك ═════════ */
function force(root: THREE.Group): SceneInstance {
  const n = poleBox(C.N, 1.3, 2.5, 2.5);
  n.position.x = -2.45;
  const sPole = poleBox(C.S, 1.3, 2.5, 2.5);
  sPole.position.x = 2.45;
  root.add(n, sPole);
  const flowB = fieldBetweenPoles(root, 1.8, [-0.75, 0, 0.75], [-0.75, 0, 0.75]);
  const bArrow = makeArrow(C.B, 0.045);
  root.add(bArrow.group);
  bArrow.set(V(-0.75, 1.55, 0), X, 1.5);

  const wireG = new THREE.Group();
  root.add(wireG);
  const geo = new THREE.CylinderGeometry(0.07, 0.07, 1, 24);
  geo.rotateX(Math.PI / 2);
  const rod = new THREE.Mesh(geo, mat.copper());
  wireG.add(rod);
  const line = new THREE.LineCurve3(V(0, 0, -1), V(0, 0, 1));
  const beads = makeFlow([line], 8, C.I, 0.105);
  wireG.add(beads.mesh);
  const fArrow = makeArrow(C.F, 0.06);
  const iArrow = makeArrow(C.I, 0.045);
  root.add(fArrow.group, iArrow.group);

  let y = 0;
  let lastLen = 0;
  const dir = V();
  return {
    update(p, _t, dt) {
      const th = rad(p.theta);
      const s = sgn(p.I);
      const len = 1.2 + p.L * 0.045;
      if (Math.abs(len - lastLen) > 1e-4) {
        lastLen = len;
        rod.scale.z = len;
        line.v1.set(0, 0, -len / 2);
        line.v2.set(0, 0, len / 2);
        beads.refresh();
      }
      wireG.rotation.y = Math.PI / 2 - th;
      const F = p.B * p.I * (p.L / 100) * Math.sin(th);
      y += (clamp(F * 0.3, -0.95, 0.95) - y) * Math.min(1, dt * 5);
      wireG.position.y = y;
      beads.update(dt, p.I * 0.3);
      flowB.update(dt, 0.5 + p.B * 1.6);
      dir.set(Math.cos(th), 0, Math.sin(th));
      const fl = Math.abs(F) < 0.004 ? 0 : clamp(0.35 + Math.abs(F) * 0.4, 0.4, 1.5) * Math.sign(F);
      fArrow.set(tmp.set(0, y, 0), Y, fl);
      iArrow.set(tmp.set(0, y - 0.3, 0).addScaledVector(dir, -0.5 * s), dir, 1.0 * s);
    },
    labels: [
      { text: "N", tone: "N", at: (o) => (o.set(-2.45, 0, 1.3), true) },
      { text: "S", tone: "S", at: (o) => (o.set(2.45, 0, 1.3), true) },
      { text: "B", tone: "B", at: (o) => bArrow.tip(o) },
      { text: "F", tone: "F", at: (o) => fArrow.tip(o) },
      { text: "I", tone: "I", at: (o) => iArrow.tip(o) },
    ],
  };
}

/* ═════════ 5 · سلكان متوازيان ═════════ */
function parallel(root: THREE.Group): SceneInstance {
  const mk = () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.8, 24), mat.copper()));
    const beads = makeFlow([new THREE.LineCurve3(V(0, -2.4, 0), V(0, 2.4, 0))], 10, C.I, 0.1);
    g.add(beads.mesh);
    const field = new THREE.Group();
    g.add(field);
    const rings = [-1.3, 1.3].map((yy) => {
      const c = new FnCurve((t, o) => o.set(0.4 * Math.cos(t * TAU), yy, -0.4 * Math.sin(t * TAU)));
      field.add(curveLine(c, C.B, 0.35, 0.007, 48, true));
      return c;
    });
    const flow = makeFlow(rings, 5, C.B, 0.04);
    field.add(flow.mesh);
    const arrow = makeArrow(C.F, 0.055);
    root.add(g, arrow.group);
    return { g, beads, flow, field, arrow };
  };
  const a = mk();
  const b = mk();
  const neutral = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 20), mat.glow(C.B));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 20), mat.glow(C.B, 0.25));
  neutral.add(halo);
  root.add(neutral);

  let half = 1;
  let s1 = 0;
  let s2 = 0;
  return {
    update(p, t, dt) {
      half = p.d * 0.08;
      s1 = sgn(p.I1);
      s2 = sgn(p.I2);
      a.g.position.x = -half;
      b.g.position.x = half;
      a.beads.update(dt, p.I1 * 0.3);
      b.beads.update(dt, p.I2 * 0.3);
      a.flow.update(dt, p.I1 * 0.14);
      b.flow.update(dt, p.I2 * 0.14);
      a.field.visible = s1 !== 0;
      b.field.visible = s2 !== 0;

      const F = (2e-7 * Math.abs(p.I1 * p.I2) * p.L) / (p.d / 100);
      const len = s1 * s2 === 0 ? 0 : clamp(0.35 + F * 1500, 0.4, 1.3);
      if (s1 * s2 > 0) {
        a.arrow.set(tmp.set(-half - len - 0.14, 0, 0), X, len);
        b.arrow.set(tmp.set(half + len + 0.14, 0, 0), X, -len);
      } else {
        a.arrow.set(tmp.set(-half - 0.1, 0, 0), X, -len);
        b.arrow.set(tmp.set(half + 0.1, 0, 0), X, len);
      }

      const i1 = Math.abs(p.I1);
      const i2 = Math.abs(p.I2);
      let nx = NaN;
      if (i1 > 0.05 && i2 > 0.05) {
        if (s1 * s2 > 0) nx = -half + ((p.d * i1) / (i1 + i2)) * 0.16;
        else if (Math.abs(i1 - i2) > 0.05) nx = i1 < i2 ? -half - ((p.d * i1) / (i2 - i1)) * 0.16 : half + ((p.d * i2) / (i1 - i2)) * 0.16;
      }
      neutral.visible = Number.isFinite(nx) && Math.abs(nx) < 3.4;
      if (neutral.visible) {
        neutral.position.set(nx, 1.9, 0);
        halo.scale.setScalar(1 + 0.25 * Math.sin(t * 4));
      }
    },
    labels: [
      { text: "I₁", tone: "I", at: (o) => (o.set(-half, 2.65 * (s1 || 1), 0), true) },
      { text: "I₂", tone: "I", at: (o) => (o.set(half, 2.65 * (s2 || 1), 0), true) },
      { text: "F", tone: "F", at: (o) => (o.set(-half - 0.75, 0.32, 0), s1 * s2 !== 0) },
      { text: "F", tone: "F", at: (o) => (o.set(half + 0.75, 0.32, 0), s1 * s2 !== 0) },
      { text: "نقطة التعادل", tone: "B", at: (o) => (o.copy(neutral.position).setY(2.25), neutral.visible) },
    ],
  };
}

/* ═════════ 6 · عزم الازدواج ═════════ */
function torque(root: THREE.Group): SceneInstance {
  const n = poleBox(C.N, 1.2, 2.8, 2.3);
  n.position.x = -2.6;
  const sPole = poleBox(C.S, 1.2, 2.8, 2.3);
  sPole.position.x = 2.6;
  root.add(n, sPole);
  const flowB = fieldBetweenPoles(root, 2.0, [-0.85, 0, 0.85], [-0.7, 0, 0.7]);
  const bArrow = makeArrow(C.B, 0.045);
  root.add(bArrow.group);
  bArrow.set(V(-2.1, 1.95, 0), X, 1.35);

  const w = 1.6;
  const h = 2.0;
  const coil = new THREE.Group();
  root.add(coil);
  const frame = wirePoly([V(w / 2, -h / 2, 0), V(w / 2, h / 2, 0), V(-w / 2, h / 2, 0), V(-w / 2, -h / 2, 0), V(w / 2, -h / 2, 0)], 0.055, mat.copper());
  coil.add(frame.group);
  const beads = makeFlow([frame.path], 14, C.I, 0.095);
  coil.add(beads.mesh);
  root.add(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 4.2, 12), mat.steel()));

  const f1 = makeArrow(C.F, 0.06);
  const f2 = makeArrow(C.F, 0.06);
  const nArrow = makeArrow(C.ink, 0.03);
  root.add(f1.group, f2.group, nArrow.group);

  const curl = new THREE.Group();
  const curlMat = new THREE.MeshBasicMaterial({ color: C.F, side: THREE.DoubleSide, toneMapped: false });
  const arcGeo = new THREE.TorusGeometry(0.5, 0.03, 8, 40, Math.PI * 1.5);
  arcGeo.rotateX(Math.PI / 2);
  curl.add(new THREE.Mesh(arcGeo, curlMat));
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 16), curlMat);
  cone.rotation.z = -Math.PI / 2;
  cone.position.set(0.1, 0, -0.5);
  curl.add(cone);
  root.add(curl);

  const p1 = V();
  const p2 = V();
  const nd = V();
  let s = 0;
  let sc = 1;
  return {
    update(p, _t, dt) {
      const th = rad(p.theta);
      const phi = Math.PI / 2 - th;
      s = sgn(p.I);
      sc = clamp(Math.sqrt(p.A / 200), 0.5, 1.42);
      coil.rotation.y = phi;
      coil.scale.setScalar(sc);
      beads.update(dt, p.I * 0.4);
      flowB.update(dt, 0.5 + p.B * 1.6);
      const hw = (w / 2) * sc;
      p1.set(hw * Math.cos(phi), 0, -hw * Math.sin(phi));
      p2.copy(p1).negate();
      const fl = s === 0 ? 0 : 0.45 + 0.85 * Math.min(1, (p.B * Math.abs(p.I)) / 5);
      f1.set(p1, Z, -fl * s);
      f2.set(p2, Z, fl * s);
      nd.set(Math.sin(phi), 0, Math.cos(phi));
      nArrow.set(tmp.set(0, 0, 0), nd, 1.25);
      const k = Math.abs(Math.sin(th));
      curl.visible = s !== 0 && k > 0.04;
      curl.position.y = (h / 2) * sc + 0.5;
      const cs = 0.55 + 0.6 * k;
      curl.scale.set(cs, 1, -cs * s);
    },
    labels: [
      { text: "N", tone: "N", at: (o) => (o.set(-2.6, 0, 1.2), true) },
      { text: "S", tone: "S", at: (o) => (o.set(2.6, 0, 1.2), true) },
      { text: "B", tone: "B", at: (o) => bArrow.tip(o) },
      { text: "F", tone: "F", at: (o) => f1.tip(o) },
      { text: "F", tone: "F", at: (o) => f2.tip(o) },
      { text: "العمودي", tone: "ink", at: (o) => nArrow.tip(o, 0.3) },
      { text: "τ", tone: "F", at: (o) => (o.set(0, curl.position.y + 0.35, 0), curl.visible) },
    ],
  };
}

/* ═════════ 7 · الجلفانومتر ═════════ */
function galvo(root: THREE.Group): SceneInstance {
  const Rp = 0.86;
  const hh = 0.78;
  const xa = Math.sqrt(Rp * Rp - hh * hh);
  const a0 = Math.atan2(hh, -xa);
  const shape = new THREE.Shape();
  shape.moveTo(-2.4, -hh);
  shape.lineTo(-xa, -hh);
  shape.absarc(0, 0, Rp, -a0, a0, true);
  shape.lineTo(-2.4, hh);
  shape.closePath();
  const poleGeo = new THREE.ExtrudeGeometry(shape, { depth: 1.2, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 40 });
  poleGeo.translate(0, 0, -0.6);
  const north = new THREE.Mesh(poleGeo, mat.gloss(C.N));
  const south = new THREE.Mesh(poleGeo, mat.gloss(C.S));
  south.scale.x = -1;
  root.add(north, south);

  const coreGeo = new THREE.CylinderGeometry(0.5, 0.5, 1.05, 48);
  coreGeo.rotateX(Math.PI / 2);
  root.add(new THREE.Mesh(coreGeo, mat.steel()));
  const axGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.9, 12);
  axGeo.rotateX(Math.PI / 2);
  root.add(new THREE.Mesh(axGeo, mat.steel()));

  // مجال قطري في الفجوة
  const radial: THREE.Curve<THREE.Vector3>[] = [];
  for (const deg of [140, 160, 180, 200, 220]) {
    const a = rad(deg);
    radial.push(new THREE.LineCurve3(V(0.84 * Math.cos(a), 0.84 * Math.sin(a), 0.68), V(0.52 * Math.cos(a), 0.52 * Math.sin(a), 0.68)));
  }
  for (const deg of [-40, -20, 0, 20, 40]) {
    const a = rad(deg);
    radial.push(new THREE.LineCurve3(V(0.52 * Math.cos(a), 0.52 * Math.sin(a), 0.68), V(0.84 * Math.cos(a), 0.84 * Math.sin(a), 0.68)));
  }
  radial.forEach((c) => root.add(curveLine(c, C.B, 0.55, 0.008, 2)));
  const flowB = makeFlow(radial, 1, C.B, 0.03);
  root.add(flowB.mesh);

  // الجزء الدوّار: ملف + مؤشر
  const rot = new THREE.Group();
  root.add(rot);
  const r = 0.69;
  const frame = wirePoly([V(r, 0, 0.68), V(r, 0, -0.68), V(-r, 0, -0.68), V(-r, 0, 0.68), V(r, 0, 0.68)], 0.04, mat.copper());
  rot.add(frame.group);
  const beads = makeFlow([frame.path], 8, C.I, 0.065);
  rot.add(beads.mesh);
  const needleGeo = new THREE.BoxGeometry(0.035, 2.05, 0.02);
  needleGeo.translate(0, 1.025, 0);
  const needle = new THREE.Mesh(needleGeo, mat.gloss(C.ink));
  needle.position.z = 0.86;
  const tipDot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), mat.glow(C.F));
  tipDot.position.set(0, 2.05, 0.86);
  rot.add(needle, tipDot);

  // زنبرك حلزوني
  const spiral = new FnCurve((t, o) => {
    const q = 0.05 + 0.27 * t;
    return o.set(q * Math.cos(t * 5 * TAU), q * Math.sin(t * 5 * TAU), 0.8);
  });
  root.add(new THREE.Mesh(new THREE.TubeGeometry(spiral, 200, 0.012, 6, false), mat.copper()));

  // التدريج
  const scale = new THREE.Group();
  scale.position.z = 0.84;
  const arc = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.013, 6, 48, Math.PI / 2), mat.glow(C.ink, 0.7));
  arc.rotation.z = Math.PI / 4;
  scale.add(arc);
  for (let i = -5; i <= 5; i++) {
    const a = Math.PI / 2 - rad(i * 9);
    const big = i % 5 === 0;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.018, big ? 0.2 : 0.11, 0.01), mat.glow(C.ink, 0.75));
    const rr = 2.12 + (big ? 0.1 : 0.055);
    tick.position.set(rr * Math.cos(a), rr * Math.sin(a), 0);
    tick.rotation.z = a - Math.PI / 2;
    scale.add(tick);
  }
  root.add(scale);

  let ang = 0;
  let vel = 0;
  return {
    update(p, _t, dt) {
      const target = rad(clamp(p.I * p.S, -45, 45));
      const step = Math.min(dt, 0.033);
      vel += (70 * (target - ang) - 7.5 * vel) * step;
      ang += vel * step;
      rot.rotation.z = -ang;
      beads.update(dt, p.I * 0.03);
      flowB.update(dt, 0.25);
    },
    labels: [
      { text: "N", tone: "N", at: (o) => (o.set(-1.75, -0.2, 0.66), true) },
      { text: "S", tone: "S", at: (o) => (o.set(1.75, -0.2, 0.66), true) },
      { text: "قطب مقعّر", tone: "ink", at: (o) => (o.set(-1.5, 1.02, 0.6), true) },
      { text: "حديد مطاوع", tone: "ink", at: (o) => (o.set(0, -1.02, 0.6), true) },
      { text: "ملف", tone: "I", at: (o) => (o.set(r * Math.cos(-ang) + 0.3, r * Math.sin(-ang) + 0.28, 0.7), true) },
      { text: "زنبرك", tone: "ink", at: (o) => (o.set(0.55, 0.62, 0.8), true) },
      { text: "0", tone: "ink", at: (o) => (o.set(0, 2.52, 0.84), true) },
    ],
  };
}

/* ═════════ 8–10 · دوائر الأجهزة ═════════ */
function gPuck() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.3, 56), mat.gloss(0x2a2633));
  body.position.y = 0.15;
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.02, 56), mat.gloss(0xfff8ee));
  dial.position.y = 0.31;
  const pivot = new THREE.Group();
  pivot.position.set(0, 0.345, 0.3);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.64), mat.glow(C.N));
  needle.position.z = -0.32;
  pivot.add(needle);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 20), mat.gloss(C.ink));
  hub.position.set(0, 0.345, 0.3);
  g.add(body, dial, pivot, hub);
  let f = 0;
  return {
    g,
    setFrac(target: number, dt: number) {
      f += (clamp(target, 0, 1) - f) * Math.min(1, dt * 5);
      pivot.rotation.y = (0.5 - f) * 1.75;
    },
  };
}

function resistor(color: number, len: number, alongZ = false) {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(0.17, 0.17, len, 28);
  geo.rotateZ(Math.PI / 2);
  g.add(new THREE.Mesh(geo, mat.gloss(color)));
  for (const k of [-0.3, 0, 0.3]) {
    const band = new THREE.CylinderGeometry(0.176, 0.176, len * 0.08, 28);
    band.rotateZ(Math.PI / 2);
    const m = new THREE.Mesh(band, mat.gloss(0xfff8ee));
    m.position.x = k * len;
    g.add(m);
  }
  g.position.y = 0.17;
  if (alongZ) g.rotation.y = Math.PI / 2;
  return g;
}

function meter(mode: "ammeter" | "voltmeter" | "ohmmeter") {
  return (root: THREE.Group): SceneInstance => {
    const board = roundedBox(7.4, 0.14, 3.8, 0.07, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.25, transparent: true, opacity: 0.55, clearcoat: 1 }));
    board.position.y = -0.07;
    root.add(board);
    const y = 0.07;
    const cu = mat.copper();
    const puck = gPuck();
    root.add(puck.g);
    const terminal = (x: number, z: number, color: number) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 20), mat.gloss(color));
      m.position.set(x, y, z);
      root.add(m);
    };

    if (mode === "ammeter") {
      const A = wirePoly([V(-3.3, y, 0), V(-1.8, y, 0), V(-1.8, y, -0.95), V(1.8, y, -0.95), V(1.8, y, 0), V(3.3, y, 0)], 0.04, cu);
      const Bp = wirePoly([V(-3.3, y, 0), V(-1.8, y, 0), V(-1.8, y, 0.95), V(1.8, y, 0.95), V(1.8, y, 0), V(3.3, y, 0)], 0.04, cu);
      root.add(A.group, Bp.group);
      puck.g.position.set(0, 0, -0.95);
      const rs = resistor(C.F, 1.0);
      rs.position.z = 0.95;
      root.add(rs);
      terminal(-3.3, 0, C.N);
      terminal(3.3, 0, C.ink);
      const flow = makeFlow([A.path, Bp.path], 18, C.I, 0.075);
      root.add(flow.mesh);
      return {
        update(p, _t, dt) {
          const fa = clamp(p.Ig / 1000 / p.I, 0, 1);
          flow.update(dt, 1.3, [fa, 1 - fa]);
          puck.setFrac(1, dt);
        },
        labels: [
          { text: "G", tone: "ink", at: (o) => (o.set(0, 0.75, -0.95), true) },
          { text: "Rs · توازي", tone: "F", at: (o) => (o.set(0, 0.62, 0.95), true) },
          { text: "I", tone: "I", at: (o) => (o.set(-2.7, 0.42, 0), true) },
          { text: "Ig", tone: "I", at: (o) => (o.set(-1.8, 0.42, -0.95), true) },
          { text: "Is", tone: "I", at: (o) => (o.set(-1.8, 0.42, 0.95), true) },
        ],
      };
    }

    if (mode === "voltmeter") {
      const A = wirePoly([V(-3.3, y, 0), V(3.3, y, 0)], 0.04, cu);
      root.add(A.group);
      puck.g.position.set(1.3, 0, 0);
      const rm = resistor(C.F, 1.5);
      rm.position.x = -1.2;
      root.add(rm);
      terminal(-3.3, 0, C.N);
      terminal(3.3, 0, C.ink);
      const flow = makeFlow([A.path], 9, C.I, 0.075);
      root.add(flow.mesh);
      return {
        update(p, _t, dt) {
          rm.scale.x = clamp(0.6 + p.V / 60, 0.6, 1.5);
          flow.update(dt, 0.7);
          puck.setFrac(1, dt);
        },
        labels: [
          { text: "G", tone: "ink", at: (o) => (o.set(1.3, 0.75, 0), true) },
          { text: "Rm · توالي", tone: "F", at: (o) => (o.set(-1.2, 0.68, 0), true) },
          { text: "Ig", tone: "I", at: (o) => (o.set(-2.75, 0.42, 0), true) },
          { text: "V", tone: "B", at: (o) => (o.set(0, 0.3, 1.2), true) },
        ],
      };
    }

    const L = wirePoly([V(-2.4, y, 1.05), V(-2.4, y, -1.05), V(2.4, y, -1.05), V(2.4, y, 1.05), V(-2.4, y, 1.05)], 0.04, cu);
    root.add(L.group);
    puck.g.position.set(-0.7, 0, -1.05);
    const rc = resistor(0x8e8a9c, 0.9);
    rc.position.set(1.2, 0.17, -1.05);
    const rx = resistor(C.F, 1.2);
    rx.position.set(0, 0.17, 1.05);
    const bat = new THREE.Group();
    const cell = new THREE.CylinderGeometry(0.2, 0.2, 0.8, 28);
    cell.rotateX(Math.PI / 2);
    bat.add(new THREE.Mesh(cell, mat.gloss(C.I)));
    const cap = new THREE.CylinderGeometry(0.09, 0.09, 0.12, 20);
    cap.rotateX(Math.PI / 2);
    const capM = new THREE.Mesh(cap, mat.steel());
    capM.position.z = -0.46;
    bat.add(capM);
    bat.position.set(-2.4, 0.2, 0);
    root.add(rc, rx, bat);
    const flow = makeFlow([L.path], 16, C.I, 0.075);
    root.add(flow.mesh);
    return {
      update(p, _t, dt) {
        const r0 = p.VB / (p.Ig / 1000);
        const frac = r0 / (r0 + p.Rx);
        rx.visible = p.Rx > 1;
        rx.scale.x = clamp(0.55 + p.Rx / 15000, 0.55, 1.5);
        flow.update(dt, 0.15 + 1.5 * frac);
        puck.setFrac(frac, dt);
      },
      labels: [
        { text: "G", tone: "ink", at: (o) => (o.set(-0.7, 0.75, -1.05), true) },
        { text: "Rc", tone: "ink", at: (o) => (o.set(1.2, 0.65, -1.05), true) },
        { text: "VB", tone: "I", at: (o) => (o.set(-2.4, 0.72, 0), true) },
        { text: "Rx", tone: "F", at: (o) => (o.set(0, 0.65, 1.05), true) },
      ],
    };
  };
}

export const SCENES: Record<SceneKey, SceneMeta> = {
  wire: { build: wire, cam: [4.6, 3.4, 6.4], target: [0, 0, 0], shadowY: -2.9 },
  loop: { build: loop, cam: [4.4, 3.2, 6.2], target: [0, 0, 0], shadowY: -2.6 },
  solenoid: { build: solenoid, cam: [3.6, 2.8, 7.4], target: [0, 0, 0], shadowY: -2.3 },
  force: { build: force, cam: [3.6, 2.6, 7.2], target: [0, 0.1, 0], shadowY: -1.7 },
  parallel: { build: parallel, cam: [2.2, 1.4, 6.9], target: [0, 0, 0], shadowY: -2.7 },
  torque: { build: torque, cam: [3.4, 2.8, 7.6], target: [0, 0.2, 0], shadowY: -1.9 },
  galvo: { build: galvo, cam: [1.6, 1.4, 7.6], target: [0, 0.75, 0], shadowY: -1.3 },
  ammeter: { build: meter("ammeter"), cam: [0, 5.2, 6], target: [0, 0, 0], shadowY: -0.5 },
  voltmeter: { build: meter("voltmeter"), cam: [0, 5.2, 6], target: [0, 0, 0], shadowY: -0.5 },
  ohmmeter: { build: meter("ohmmeter"), cam: [0, 5.2, 6], target: [0, 0, 0], shadowY: -0.5 },
};
