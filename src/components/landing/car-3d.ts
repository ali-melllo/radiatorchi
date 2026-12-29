import * as THREE from "three";
import { STAGES } from "./car-stages";

const RED = 0xf01420;
type V = [number, number, number];

function softDot(rgb: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  fill.addColorStop(0, `rgba(${rgb},1)`);
  fill.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = fill;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function createCar(canvas: HTMLCanvasElement, state: { progress: number; drag: number; paint: string; hop: number }, still: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 768 ? 1.5 : 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const rig = new THREE.Group();
  scene.add(rig, new THREE.HemisphereLight(0xffffff, 0x334455, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(4, 6, 5);
  scene.add(sun);

  const line = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.55 });
  const glass = new THREE.MeshPhysicalMaterial({ color: RED, metalness: 0.35, roughness: 0.28, clearcoat: 1, transparent: true });
  const systems = new Map<string, { group: THREE.Group; mat: THREE.MeshStandardMaterial; out: THREE.Vector3; k: number }>();

  function system(id: string, out: V) {
    const s = { group: new THREE.Group(), mat: new THREE.MeshStandardMaterial({ color: 0x8a9099, metalness: 0.65, roughness: 0.35 }), out: new THREE.Vector3(...out), k: 0 };
    systems.set(id, s);
    rig.add(s.group);
    return s;
  }
  function add(id: string, geo: THREE.BufferGeometry, pos: V, rot: V = [0, 0, 0]) {
    const s = systems.get(id)!;
    const mesh = new THREE.Mesh(geo, s.mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    s.group.add(mesh);
    return mesh;
  }
  const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
  const cyl = (r: number, h: number) => new THREE.CylinderGeometry(r, r, h, 28);

  // Body shell: extruded side profile with real wheel arches.
  const shape = new THREE.Shape();
  shape.moveTo(-2.1, 0);
  shape.lineTo(-2.1, 0.45);
  shape.quadraticCurveTo(-2.05, 0.6, -1.8, 0.65);
  shape.lineTo(-1.35, 1.3);
  shape.quadraticCurveTo(-1.2, 1.42, -1, 1.42);
  shape.lineTo(0.15, 1.42);
  shape.quadraticCurveTo(0.45, 1.4, 0.65, 1.2);
  shape.lineTo(1.05, 0.8);
  shape.lineTo(1.85, 0.66);
  shape.quadraticCurveTo(2.15, 0.55, 2.15, 0.3);
  shape.lineTo(2.15, 0);
  shape.lineTo(1.78, 0);
  shape.absarc(1.35, 0, 0.43, 0, Math.PI, false);
  shape.lineTo(-0.87, 0);
  shape.absarc(-1.3, 0, 0.43, 0, Math.PI, false);
  shape.closePath();
  const shellGeo = new THREE.ExtrudeGeometry(shape, { depth: 1.6, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.1, bevelSegments: 3, curveSegments: 24 });
  shellGeo.translate(0, 0, -0.8);
  const body = system("body", [0, 0.75, 0]);
  body.group.add(new THREE.Mesh(shellGeo, glass), new THREE.LineSegments(new THREE.EdgesGeometry(shellGeo, 24), line));
  const lamp = new THREE.MeshStandardMaterial({ color: 0xfff6d5, emissive: 0xffd36b, emissiveIntensity: 1 });
  const pane = new THREE.MeshStandardMaterial({ color: 0x0e1621, metalness: 0.9, roughness: 0.08, transparent: true });
  for (const z of [-0.55, 0.55]) {
    body.group.add(new THREE.Mesh(box(0.08, 0.13, 0.34), lamp));
    body.group.children.at(-1)!.position.set(2.19, 0.42, z);
  }
  const windows: [number, number][][] = [[[-1.25, 0.82], [-1.0, 1.26], [-0.45, 1.29], [-0.45, 0.82]], [[-0.32, 0.82], [-0.32, 1.29], [0.3, 1.27], [0.85, 0.82]]];
  for (const points of windows) {
    const geo = new THREE.ShapeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))));
    for (const z of [-0.915, 0.915]) {
      const glassPane = new THREE.Mesh(geo, pane);
      glassPane.position.z = z;
      body.group.add(glassPane);
    }
  }

  system("engine", [0, 0.95, 0]);
  add("engine", box(0.55, 0.36, 0.75), [1.3, 0.36, 0]);
  for (let i = 0; i < 4; i++) add("engine", cyl(0.07, 0.18), [1.3, 0.62, -0.27 + i * 0.18]);

  system("cooling", [0.9, 0.15, 0]);
  for (let i = 0; i < 13; i++) add("cooling", box(0.06, 0.42, 0.035), [1.95, 0.32, -0.45 + i * 0.075]);
  for (const y of [0.08, 0.56]) add("cooling", box(0.11, 0.07, 1), [1.95, y, 0]);
  add("cooling", new THREE.TorusGeometry(0.17, 0.035, 10, 32), [1.82, 0.32, 0], [0, Math.PI / 2, 0]);

  system("filters", [0, 0.8, 0.9]);
  add("filters", cyl(0.14, 0.28), [1.55, 0.6, 0.45]);
  add("filters", box(0.34, 0.12, 0.3), [1, 0.62, 0.45]);

  system("electrical", [0, 0.8, -0.9]);
  add("electrical", box(0.32, 0.24, 0.24), [1.55, 0.56, -0.5]);
  for (const x of [1.47, 1.63]) add("electrical", cyl(0.03, 0.07), [x, 0.72, -0.5]);
  add("electrical", cyl(0.13, 0.2), [0.95, 0.4, -0.45], [Math.PI / 2, 0, 0]);

  system("transmission", [0, -0.7, 0]);
  add("transmission", cyl(0.2, 0.5), [0.75, 0.22, 0], [0, 0, Math.PI / 2]);
  add("transmission", cyl(0.05, 2), [-0.5, 0.14, 0], [0, 0, Math.PI / 2]);
  add("transmission", cyl(0.15, 0.25), [-1.3, 0.1, 0], [Math.PI / 2, 0, 0]);

  system("brakes", [0, 0, 0.6]);
  system("suspension", [0, 0.6, 0.35]);
  const coil = new THREE.CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => new THREE.Vector3(Math.cos(i * 0.72) * 0.11, i * 0.0055, Math.sin(i * 0.72) * 0.11)));
  const wheels: THREE.Group[] = [];
  const tyre = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.8 });
  const rim = new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.8, roughness: 0.25 });
  for (const x of [-1.3, 1.35])
    for (const side of [-1, 1]) {
      const wheel = new THREE.Group();
      wheel.position.set(x, 0, side * 0.86);
      wheel.userData.side = side;
      wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.1, 18, 48), tyre), new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 10, 40), rim));
      for (let i = 0; i < 5; i++) {
        const spoke = new THREE.Mesh(box(0.38, 0.045, 0.04), rim);
        spoke.rotation.z = (i * Math.PI) / 5;
        wheel.add(spoke);
      }
      rig.add(wheel);
      wheels.push(wheel);
      add("brakes", cyl(0.2, 0.05), [x, 0, side * 0.7], [Math.PI / 2, 0, 0]);
      add("brakes", box(0.12, 0.2, 0.12), [x - 0.17, 0.05, side * 0.7]);
      add("suspension", new THREE.TubeGeometry(coil, 180, 0.022, 8), [x, 0.08, side * 0.55]);
      add("suspension", cyl(0.035, 0.6), [x, 0.35, side * 0.55]);
    }

  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ map: softDot("0,0,0"), transparent: true, opacity: 0.55, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(2.8, 1.5, 1);
  rig.add(shadow);
  shadow.position.y = -0.39;

  // Exterior details
  const trim = new THREE.MeshStandardMaterial({ color: 0x15171b, metalness: 0.4, roughness: 0.55, transparent: true });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xdfe4ea, metalness: 0.9, roughness: 0.15, transparent: true });
  const tail = new THREE.MeshStandardMaterial({ color: 0x8a0008, emissive: 0xff1020, emissiveIntensity: 0.8 });
  const part = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = body.group) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  for (const z of [-1, 1]) {
    part(box(0.2, 0.12, 0.2), glass, 0.86, 0.9, z * 1.03);
    part(box(0.08, 0.04, 0.16), trim, 0.88, 0.85, z * 0.94);
    part(box(1.75, 0.13, 0.05), trim, 0, 0.04, z * 0.91);
    part(box(1.5, 0.035, 0.035), chrome, -0.45, 1.5, z * 0.62);
    part(box(0.07, 0.2, 0.3), tail, -2.16, 0.48, z * 0.6);
    for (const x of [-0.75, 0.18]) part(box(0.2, 0.04, 0.04), chrome, x, 0.66, z * 0.93);
    for (const x of [-1.08, -0.38, 0.72]) part(box(0.014, 0.66, 0.012), trim, x, 0.45, z * 0.915);
    for (const x of [-1.3, 1.35]) part(new THREE.TorusGeometry(0.45, 0.045, 8, 32, Math.PI), trim, x, 0, z * 0.9);
  }
  for (let i = 0; i < 3; i++) part(box(0.04, 0.035, 0.66 - i * 0.08), chrome, 2.22, 0.36 - i * 0.08, 0);
  part(box(0.12, 0.14, 1.66), trim, 2.14, 0.06, 0);
  part(box(0.12, 0.14, 1.66), trim, -2.1, 0.06, 0);
  part(cyl(0.06, 0.22), chrome, -2.16, 0.02, 0.45).rotation.z = Math.PI / 2;
  part(box(0.22, 0.06, 0.8), trim, -1.32, 1.4, 0);
  for (const z of [-0.38, 0.38]) {
    part(box(0.16, 0.5, 0.42), trim, -0.45, 0.68, z).rotation.z = 0.18;
    part(box(0.4, 0.12, 0.42), trim, -0.25, 0.42, z);
  }
  part(new THREE.TorusGeometry(0.17, 0.025, 8, 28), trim, 0.55, 0.82, 0.38).rotation.set(0, Math.PI / 2, 0.3);

  // Hood hinged at the windscreen: lifts to reveal the engine bay.
  const hood = new THREE.Group();
  hood.position.set(1.1, 0.88, 0);
  body.group.add(hood);
  part(box(0.88, 0.035, 1.5), glass, 0.46, -0.04, 0, hood).rotation.z = -0.17;

  // Headlight beams
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (const z of [-0.55, 0.55]) part(new THREE.ConeGeometry(0.34, 1.5, 24, 1, true), beamMat, 2.95, 0.42, z, rig).rotation.z = Math.PI / 2;

  // Working parts
  const pistons = [0, 1, 2, 3].map((n) => add("engine", cyl(0.05, 0.12), [1.3, 0.72, -0.27 + n * 0.18]));
  const blades = [0, 1, 2, 3].map(() => add("cooling", box(0.02, 0.32, 0.06), [1.82, 0.32, 0]));

  // Sparks that orbit whichever system is being shown
  const centres: Record<string, V> = { body: [0, 0.8, 0], engine: [1.3, 0.5, 0], cooling: [1.9, 0.35, 0], filters: [1.3, 0.62, 0.45], electrical: [1.3, 0.55, -0.5], transmission: [0, 0.2, 0], brakes: [1.35, 0, 0.95], suspension: [1.35, 0.3, 0.6] };
  const seeds = Array.from({ length: innerWidth < 768 ? 28 : 60 }, (_, n) => n * 2.399);
  const sparkGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(seeds.length * 3), 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ map: softDot("255,70,80"), size: 0.13, transparent: true, depthWrite: false }));
  sparks.frustumCulled = false;
  rig.add(sparks);
  const centre = new THREE.Vector3(0, 0.8, 0);
  const target = new THREE.Vector3();
  let slow = 0;

  const theme = () => line.color.set(getComputedStyle(canvas).color);
  theme();
  const themeWatch = new MutationObserver(() => requestAnimationFrame(theme));
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h || 1;
    camera.updateProjectionMatrix();
  };
  const sizeWatch = new ResizeObserver(resize);
  sizeWatch.observe(canvas);

  const cur = { yaw: STAGES[0]!.yaw - (still ? 0 : 2.5), pitch: 0.8, roll: 0, zoom: still ? 1 : 1.7 };
  const red = new THREE.Color(RED);
  const grey = new THREE.Color(0x8a9099);
  const clock = new THREE.Clock();
  let time = 0;

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    time += dt;
    const ease = still ? 1 : 1 - Math.exp(-4 * dt);
    const p = state.progress * (STAGES.length - 1);
    const i = Math.min(Math.floor(p), STAGES.length - 2);
    const t = THREE.MathUtils.smoothstep(p - i, 0, 1);
    for (const key of ["yaw", "pitch", "roll", "zoom"] as const)
      cur[key] += (THREE.MathUtils.lerp(STAGES[i]![key], STAGES[i + 1]![key], t) - cur[key]) * ease;
    const active = STAGES[Math.round(p)]!.id;

    for (const [id, s] of systems) {
      s.k += ((id === active && !(id === "body" && p < 0.5) ? 1 : 0) - s.k) * ease;
      s.group.position.copy(s.out).multiplyScalar(s.k);
      s.mat.color.lerpColors(grey, red, id === "body" ? Math.max(s.k, 0.4) : s.k);
      s.mat.emissive.copy(red).multiplyScalar(s.k * (still ? 0.3 : 0.3 + Math.sin(time * 4) * 0.15));
    }
    const solid = 1 - THREE.MathUtils.smoothstep(p, 0.15, 0.85);
    glass.opacity = 0.14 + solid * 0.83;
    glass.depthWrite = solid > 0.5;
    glass.color.set(state.paint);
    pane.opacity = 0.2 + solid * 0.8;
    state.hop = Math.max(0, state.hop - dt * 1.6);
    const bounce = Math.sin((1 - state.hop) * Math.PI * 3) * state.hop;
    rig.scale.set(1 - bounce * 0.08, 1 + bounce * 0.14, 1 - bounce * 0.08);
    lamp.emissiveIntensity = state.hop > 0 ? 1 + Math.sin(state.hop * 40) * 2 : 1;
    pane.depthWrite = trim.depthWrite = chrome.depthWrite = solid > 0.5;
    trim.opacity = chrome.opacity = 0.25 + solid * 0.75;
    beamMat.opacity = solid * 0.14 + state.hop * 0.25;
    tail.emissiveIntensity = 0.8 + state.hop * 2;
    const k = (id: string) => systems.get(id)!.k;
    hood.rotation.z = Math.max(k("engine"), k("filters"), k("electrical")) * 1.05;
    hood.position.y = 0.88 + k("body") * 0.2;
    const motion = still ? 0 : 1;
    pistons.forEach((m, n) => (m.position.y = 0.72 + Math.sin(time * 14 + n * Math.PI * 0.5) * 0.07 * k("engine") * motion));
    blades.forEach((m, n) => (m.rotation.x = (n * Math.PI) / 4 + time * (2 + k("cooling") * 14) * motion));
    systems.get("suspension")!.group.scale.y = 1 + Math.sin(time * 7) * 0.09 * k("suspension") * motion;

    const at = centres[active]!;
    const off = systems.get(active)!.out;
    centre.lerp(target.set(at[0] + off.x, at[1] + off.y, at[2] + off.z), ease);
    const pos = sparkGeo.getAttribute("position") as THREE.BufferAttribute;
    seeds.forEach((a, n) => {
      const turn = a + time * motion * (0.6 + (n % 5) * 0.15);
      const r = 0.45 + (n % 7) * 0.06;
      pos.setXYZ(n, centre.x + Math.cos(turn) * r, centre.y + Math.sin(a * 3 + time * motion) * 0.4, centre.z + Math.sin(turn) * r);
    });
    pos.needsUpdate = true;

    // Adaptive quality: drop resolution once if the device cannot keep up.
    slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 45 && renderer.getPixelRatio() > 1) {
      renderer.setPixelRatio(1);
      resize();
      slow = 0;
    }
    const explode = systems.get("brakes")!.k + systems.get("suspension")!.k;
    for (const w of wheels) {
      w.position.z = w.userData.side * (0.86 + explode * 0.85);
      w.rotation.z = -state.progress * 30;
    }
    rig.rotation.set(0, cur.yaw + state.drag + (still ? 0 : Math.sin(time * 0.5) * 0.05), cur.roll);
    rig.position.y = -0.45 + (still ? 0 : Math.sin(time * 1.3) * 0.025) + Math.abs(bounce) * 0.5;
    const d = (9.3 * cur.zoom) / Math.min(1, camera.aspect * 0.8);
    camera.position.set(0, Math.sin(cur.pitch) * d, Math.cos(cur.pitch) * d);
    camera.lookAt(0, 0.1, 0);
    renderer.render(scene, camera);
  }
  const visible = new IntersectionObserver(([e]) => renderer.setAnimationLoop(e?.isIntersecting ? frame : null));
  visible.observe(canvas);

  return () => {
    renderer.setAnimationLoop(null);
    themeWatch.disconnect();
    sizeWatch.disconnect();
    visible.disconnect();
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      [m.material].flat().forEach((x) => {
        (x as THREE.MeshBasicMaterial | undefined)?.map?.dispose();
        x?.dispose();
      });
    });
    renderer.dispose();
  };
}
