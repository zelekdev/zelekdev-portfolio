"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import palm from "@/data/palm.json";

/**
 * Prawdziwy zrzut ZelekIcons pocięty na elementy strony i rozłożony w 3D.
 * Przewijanie prowadzi go przez stany: rozłożony → szkic → projekt → gotowa strona.
 * Sekcje, które wyznaczają stany, mają atrybut data-stage.
 */
const SRC = "/portfolio/zelekicons.png";
const PAGE = "#f5f0e7"; // tło strony na zrzucie
const CARD = "#fffdf8"; // tło karty na zrzucie
const U = 100; // 100 px zrzutu = 1 jednostka sceny

type Rect = [x: number, y: number, w: number, h: number];
type Piece = { rect: Rect; z: number; fill: string; children?: Piece[] };

const TREE: Piece = {
  rect: [340, 0, 1227, 951],
  z: 0,
  fill: PAGE,
  children: [
    { rect: [340, 0, 1227, 70], z: 1.5, fill: PAGE },
    { rect: [370, 98, 612, 60], z: 2.2, fill: PAGE },
    {
      rect: [374, 170, 660, 456],
      z: 1.5,
      fill: CARD,
      children: [
        { rect: [403, 200, 146, 34], z: 1.1, fill: CARD },
        { rect: [403, 270, 596, 54], z: 1.5, fill: CARD },
        { rect: [403, 384, 596, 54], z: 1.1, fill: CARD },
        { rect: [403, 447, 580, 80], z: 0.8, fill: CARD },
        { rect: [403, 534, 600, 62], z: 2, fill: CARD },
      ],
    },
    { rect: [1055, 165, 490, 562], z: 1.5, fill: CARD },
    { rect: [374, 770, 380, 181], z: 1.2, fill: PAGE },
    { rect: [768, 770, 380, 181], z: 1.9, fill: PAGE },
    { rect: [1156, 770, 380, 181], z: 2.6, fill: PAGE },
  ],
};
const PALM_Z = 1.5;

type State = { rx: number; rz: number; explode: number; print: number; color: number; scale: number; y: number };
const STATES: State[] = [
  { rx: -0.92, rz: 0.56, explode: 1, print: 1, color: 0, scale: 0.72, y: -0.9 },
  { rx: -0.62, rz: 0.3, explode: 0, print: 0, color: 0, scale: 0.84, y: 0 },
  { rx: -0.98, rz: -0.6, explode: 1.25, print: 1, color: 0, scale: 0.7, y: -1.1 },
  { rx: 0, rz: 0, explode: 0, print: 1, color: 1, scale: 1, y: 0 },
];
const KEYS = Object.keys(STATES[0]) as (keyof State)[];

/** Token CSS → surowe sRGB (scena nie używa zarządzania kolorem). */
function token(name: string) {
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name);
  c.fillRect(0, 0, 1, 1);
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
  return new THREE.Vector3(r / 255, g / 255, b / 255);
}

const TONE = /* glsl */ `
  uniform vec3 uPaper; uniform vec3 uInk; uniform float uPrint; uniform float uColor;
  float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
`;

export default function SiteModel({ onReady }: { onReady: () => void }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // bez WebGL zostaje zwykły zrzut ekranu
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    camera.position.z = 40;
    const root = new THREE.Group();
    scene.add(root);

    const junk: { dispose(): void }[] = [renderer];
    const keep = <T extends { dispose(): void }>(x: T) => (junk.push(x), x);

    const shared = {
      uPaper: { value: token("--color-paper-3") },
      uInk: { value: token("--color-ink") },
      uPrint: { value: 1 },
      uColor: { value: 0 },
    };
    const inkColor = new THREE.Color().setRGB(...shared.uInk.value.toArray(), THREE.LinearSRGBColorSpace);
    // LineBasicMaterial przelicza kolor na sRGB przy zapisie; wyłączamy to dla całej sceny
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    const edge = keep(new THREE.LineBasicMaterial({ color: inkColor, transparent: true }));
    const leader = keep(new THREE.LineBasicMaterial({ color: inkColor, transparent: true, depthWrite: false }));

    const lifts: { group: THREE.Group; z: number; leader?: THREE.Object3D }[] = [];
    const voxelUniforms = { ...shared, uDepth: { value: 1 }, uScatter: { value: 0 } };
    let voxels: THREE.InstancedMesh | null = null;
    let order = 0;

    const center = ([x, y, w, h]: Rect) => new THREE.Vector2((x + w / 2) / U, -(y + h / 2) / U);

    const build = (piece: Piece, parent: THREE.Object3D, origin: THREE.Vector2, img: HTMLImageElement, pageFill: string) => {
      const [x, y, w, h] = piece.rect;
      const group = new THREE.Group();
      const c = center(piece.rect);
      group.position.set(c.x - origin.x, c.y - origin.y, 0);
      parent.add(group);

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const g = canvas.getContext("2d")!;
      g.drawImage(img, x, y, w, h, 0, 0, w, h);
      g.fillStyle = pageFill;
      piece.children?.forEach(({ rect: [cx, cy, cw, ch] }) => g.fillRect(cx - x, cy - y, cw, ch));
      const map = keep(new THREE.CanvasTexture(canvas));
      map.anisotropy = renderer.capabilities.getMaxAnisotropy();

      const material = keep(
        new THREE.ShaderMaterial({
          transparent: true,
          side: THREE.DoubleSide,
          uniforms: { ...shared, map: { value: map } },
          vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
          fragmentShader: `${TONE} uniform sampler2D map; varying vec2 vUv;
            void main() {
              vec3 c = texture2D(map, vUv).rgb;
              vec3 drawn = mix(uInk, uPaper, smoothstep(0.1, 0.92, lum(c)));
              if (uPrint < 0.01) discard;
              gl_FragColor = vec4(mix(drawn, c, uColor), uPrint);
            }`,
        }),
      );
      const plane = new THREE.Mesh(keep(new THREE.PlaneGeometry(w / U, h / U)), material);
      plane.renderOrder = order++;
      group.add(plane);

      const X = w / U / 2;
      const Y = h / U / 2;
      const corners = [[-X, -Y], [X, -Y], [X, Y], [-X, Y]].map(([a, b]) => new THREE.Vector3(a, b, 0));
      const frame = new THREE.LineLoop(keep(new THREE.BufferGeometry().setFromPoints(corners)), edge);
      frame.position.z = 0.01;
      frame.renderOrder = 100;
      group.add(frame);

      let lead: THREE.LineSegments | undefined;
      if (piece.z) {
        const pts = corners.flatMap((p) => [p, p.clone().setZ(-1)]);
        lead = new THREE.LineSegments(keep(new THREE.BufferGeometry().setFromPoints(pts)), leader);
        lead.renderOrder = 101;
        group.add(lead);
      }
      lifts.push({ group, z: piece.z, leader: lead });
      piece.children?.forEach((child) => build(child, group, c, img, child.fill));
      return group;
    };

    const buildPalm = (parent: THREE.Object3D, origin: THREE.Vector2) => {
      const cell = Math.hypot(418, 11) / 32 / U;
      const geo = keep(new THREE.BoxGeometry(cell * 1.02, cell * 1.02, 1).translate(0, 0, 0.5));
      const colors = new Float32Array(palm.length * 3);
      const rand = new Float32Array(palm.length);
      const mesh = new THREE.InstancedMesh(
        geo,
        keep(
          new THREE.ShaderMaterial({
            uniforms: voxelUniforms,
            vertexShader: `attribute vec3 aColor; attribute float aRand; uniform float uDepth; uniform float uScatter;
              varying vec3 vColor; varying vec3 vN;
              void main() {
                vColor = aColor; vN = normal;
                vec3 p = position; p.z = p.z * uDepth + aRand * uScatter;
                gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0);
              }`,
            fragmentShader: `${TONE} varying vec3 vColor; varying vec3 vN;
              void main() {
                float side = vN.z > 0.5 ? 1.0 : (abs(vN.x) > 0.5 ? 0.62 : 0.42);
                vec3 drawn = mix(uPaper, uInk, (0.35 + 0.65 * smoothstep(0.1, 0.62, lum(vColor))) * side);
                gl_FragColor = vec4(mix(drawn, vColor * side, uColor), 1.0);
              }`,
          }),
        ),
        palm.length,
      );
      const m = new THREE.Matrix4();
      const spin = new THREE.Matrix4().makeRotationZ(-Math.atan2(11, 418));
      (palm as [number, number, string][]).forEach(([i, j, hex], k) => {
        const px = 1094 + ((i + 0.5) * 418 - (j + 0.5) * 11) / 32;
        const py = 191 + ((i + 0.5) * 11 + (j + 0.5) * 418) / 32;
        m.copy(spin).setPosition(px / U - origin.x, -py / U - origin.y, 0.02);
        mesh.setMatrixAt(k, m);
        const n = parseInt(hex, 16);
        colors.set([(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255], k * 3);
        rand[k] = ((k * 7919) % 101) / 101;
      });
      geo.setAttribute("aColor", new THREE.InstancedBufferAttribute(colors, 3));
      geo.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 1));
      mesh.frustumCulled = false;
      mesh.renderOrder = 60;
      parent.add(mesh);
      keep(mesh);
      return mesh;
    };

    // ── stan
    const cur: State = { ...STATES[0], explode: 0, rz: 0.2 };
    const target: State = { ...STATES[0] };
    let spin = 0;
    let spinTarget = 0;
    let visible = true;
    let ready = false;
    let raf = 0;
    let last = 0;

    const stages = [...document.querySelectorAll<HTMLElement>("[data-stage]")];
    const readScroll = () => {
      const mid = window.innerHeight / 2;
      const mids = stages.map((s) => {
        const r = s.getBoundingClientRect();
        return r.top + r.height / 2 - mid;
      });
      let i = mids.findLastIndex((m) => m <= 0);
      i = Math.min(Math.max(i, 0), STATES.length - 2);
      let t = Math.min(Math.max(-mids[i] / (mids[i + 1] - mids[i]), 0), 1);
      // postój przy każdym etapie, ruch pomiędzy
      t = reduced.matches ? Math.round(t) : THREE.MathUtils.smootherstep(t, 0.18, 0.82);
      KEYS.forEach((k) => (target[k] = THREE.MathUtils.lerp(STATES[i][k], STATES[i + 1][k], t)));
      wake();
    };

    const draw = () => {
      root.rotation.set(cur.rx, 0, 0);
      model.rotation.z = cur.rz + spin;
      root.scale.setScalar(cur.scale);
      root.position.y = cur.y;
      lifts.forEach(({ group, z, leader: l }) => {
        const gap = z * cur.explode;
        group.position.z = gap + (z ? 0.012 : 0);
        if (l) l.scale.z = Math.max(gap, 0.0001);
      });
      shared.uPrint.value = cur.print;
      shared.uColor.value = cur.color;
      edge.opacity = 1 - cur.color;
      leader.opacity = 0.4 * Math.min(cur.explode * 2, 1) * (1 - cur.color);
      leader.visible = leader.opacity > 0.01;
      voxelUniforms.uDepth.value = 0.01 + 0.42 * Math.min(cur.explode, 1);
      voxelUniforms.uScatter.value = 0.5 * cur.explode;
      if (voxels) {
        voxels.visible = cur.print > 0.5;
        voxels.position.z = PALM_Z * cur.explode;
      }
      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      raf = 0;
      if (!visible || !ready) return;
      const dt = Math.min((now - last) / 1000, 0.05) || 0.016;
      last = now;
      const f = reduced.matches ? 1 : 1 - Math.exp(-dt * 5.5);
      let moving = false;
      KEYS.forEach((k) => {
        const d = target[k] - cur[k];
        cur[k] += d * f;
        if (Math.abs(d) > 0.0008) moving = true;
        else cur[k] = target[k];
      });
      const ds = spinTarget - spin;
      spin += ds * f;
      if (Math.abs(ds) > 0.0008) moving = true;
      draw();
      if (moving) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const model = new THREE.Group();
    root.add(model);

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      const [, , pw, ph] = TREE.rect;
      const half = Math.max(ph / U / 2, pw / U / 2 / (w / h)) * 1.02;
      camera.top = half;
      camera.bottom = -half;
      camera.right = half * (w / h);
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
      if (ready) draw();
    };

    const img = new Image();
    let dead = false;
    img.onload = () => {
      if (dead) return;
      const c = center(TREE.rect);
      const base = build(TREE, model, c, img, PAGE);
      voxels = buildPalm(base, c);
      ready = true;
      resize();
      readScroll();
      if (reduced.matches) Object.assign(cur, target);
      draw();
      onReady();
      wake();
    };
    img.src = SRC;

    // ── obracanie przeciągnięciem; po puszczeniu model wraca na miejsce
    let from: number | null = null;
    const down = (e: PointerEvent) => {
      from = e.clientX;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (from === null) return;
      spinTarget = THREE.MathUtils.clamp((e.clientX - from) * 0.006, -1.4, 1.4);
      wake();
    };
    const up = () => {
      from = null;
      spinTarget = 0;
      wake();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    });
    io.observe(el);
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", readScroll);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      junk.reverse().forEach((x) => x.dispose());
      renderer.domElement.remove();
    };
  }, [onReady]);

  return <div ref={host} className="stage__canvas" aria-hidden="true" />;
}
