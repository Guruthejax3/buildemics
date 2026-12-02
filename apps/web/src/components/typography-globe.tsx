"use client";

import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import * as THREE from "three";

type Ink = "white" | "violet" | "deep";

const TEXT = "PHD MENTORS  ·  BUILDEMICS";

type LayerSpec = {
  radius: number;
  rows: number;
  phraseWidth: number;
  fontSize: number;
  tint: Ink;
  opacity: number;
  latitudeOffset: number;
  phase: number;
  roll: number;
};

function makeTextTexture(tint: Ink, fontSize: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 160;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The globe text texture could not be created.");

  const heading = document.querySelector("h1");
  const headingFamily = heading ? getComputedStyle(heading).fontFamily : "Inter, Arial, sans-serif";
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.font = `800 ${fontSize}px ${headingFamily}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.lineJoin = "round";

  if (tint === "white") {
    context.shadowColor = "rgba(98, 53, 167, .7)";
    context.shadowBlur = 1.5;
    context.shadowOffsetX = 1;
    context.shadowOffsetY = 1;
    context.fillStyle = "#fbf9ff";
    context.strokeStyle = "rgba(29, 12, 49, .94)";
    context.lineWidth = 8;
  } else if (tint === "violet") {
    context.fillStyle = "rgba(185, 143, 239, .94)";
    context.strokeStyle = "rgba(27, 10, 45, .92)";
    context.lineWidth = 6;
  } else {
    context.fillStyle = "rgba(105, 67, 153, .9)";
    context.strokeStyle = "rgba(12, 5, 20, .8)";
    context.lineWidth = 2.6;
  }

  context.strokeText(TEXT, canvas.width / 2, canvas.height / 2, canvas.width - 24);
  context.fillText(TEXT, canvas.width / 2, canvas.height / 2, canvas.width - 24);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function createSphericalTextLayer(spec: LayerSpec, material: THREE.MeshBasicMaterial) {
  const phraseGeometry = new THREE.PlaneGeometry(1, 160 / 768);
  const latitudeRows = Array.from({ length: spec.rows }, (_, index) => {
    const t = spec.rows === 1 ? 0.5 : index / (spec.rows - 1);
    const latitude = (t - 0.5) * Math.PI * 0.82 + spec.latitudeOffset;
    return { latitude, index };
  });

  const placements: Array<{ position: THREE.Vector3; quaternion: THREE.Quaternion; width: number }> = [];
  for (const row of latitudeRows) {
    const rowRadius = spec.radius * Math.cos(row.latitude);
    const circumference = 2 * Math.PI * rowRadius;
    const count = Math.max(3, Math.round(circumference / (spec.phraseWidth * 0.88)));
    const rowOffset = ((row.index % 2) * 0.5 + spec.phase) * (Math.PI * 2 / count);

    for (let segment = 0; segment < count; segment += 1) {
      const longitude = segment * Math.PI * 2 / count + rowOffset;
      const cosLatitude = Math.cos(row.latitude);
      const normal = new THREE.Vector3(
        cosLatitude * Math.sin(longitude),
        Math.sin(row.latitude),
        cosLatitude * Math.cos(longitude),
      ).normalize();
      const position = normal.clone().multiplyScalar(spec.radius);
      const tangent = new THREE.Vector3(Math.cos(longitude), 0, -Math.sin(longitude)).normalize();
      const up = normal.clone().cross(tangent).normalize();
      const roll = Math.sin(row.index * 1.71 + segment * 0.83 + spec.phase) * spec.roll;
      const rolledTangent = tangent.clone().multiplyScalar(Math.cos(roll)).addScaledVector(up, Math.sin(roll));
      const rolledUp = up.clone().multiplyScalar(Math.cos(roll)).addScaledVector(tangent, -Math.sin(roll));
      const basis = new THREE.Matrix4().makeBasis(rolledTangent, rolledUp, normal);
      const quaternion = new THREE.Quaternion().setFromRotationMatrix(basis);
      placements.push({ position, quaternion, width: spec.phraseWidth * (0.76 + Math.cos(row.latitude) * 0.24) });
    }
  }

  const mesh = new THREE.InstancedMesh(phraseGeometry, material, placements.length);
  mesh.count = placements.length;
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  const matrix = new THREE.Matrix4();
  const scale = new THREE.Vector3();
  placements.forEach((placement, index) => {
    scale.set(placement.width, placement.width, 1);
    matrix.compose(placement.position, placement.quaternion, scale);
    mesh.setMatrixAt(index, matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  return { mesh, geometry: phraseGeometry };
}

export default function TypographyGlobe() {
  const rootRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<THREE.Group | null>(null);
  const dragRef = useRef({ active: false, x: 0, y: 0, lastAt: 0, velocityX: 0, velocityY: 0 });
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 4.65);

    const globe = new THREE.Group();
    globe.rotation.set(-0.1, 0.22, 0);
    groupRef.current = globe;
    scene.add(globe);

    const outer = new THREE.Group();
    const middle = new THREE.Group();
    const inner = new THREE.Group();
    middle.rotation.set(0.18, -0.31, 0.13);
    inner.rotation.set(-0.29, 0.43, -0.19);
    globe.add(outer, middle, inner);

    const whiteTexture = makeTextTexture("white", 60);
    const violetTexture = makeTextTexture("violet", 50);
    const deepTexture = makeTextTexture("deep", 43);
    const materialFor = (map: THREE.Texture, opacity: number) => new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      opacity,
      alphaTest: 0.035,
      depthTest: true,
      depthWrite: true,
      side: THREE.FrontSide,
      toneMapped: false,
    });
    const whiteMaterial = materialFor(whiteTexture, 0.98);
    const violetMaterial = materialFor(violetTexture, 0.68);
    const deepMaterial = materialFor(deepTexture, 0.46);
    const geometries: THREE.BufferGeometry[] = [];
    const materials = [whiteMaterial, violetMaterial, deepMaterial];

    const syncTheme = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      root.dataset.theme = dark ? "dark" : "light";
      violetMaterial.opacity = dark ? 0.7 : 0.9;
      violetMaterial.color.set(dark ? "#ffffff" : "#8050b8");
      deepMaterial.opacity = dark ? 0.48 : 0.76;
      deepMaterial.color.set(dark ? "#ffffff" : "#542c82");
    };
    syncTheme();
    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const layerSpecs: LayerSpec[] = [
      { radius: 1.34, rows: 14, phraseWidth: 1.12, fontSize: 60, tint: "white", opacity: 0.98, latitudeOffset: 0, phase: 0.12, roll: 0.32 },
      { radius: 0.99, rows: 12, phraseWidth: 0.9, fontSize: 50, tint: "violet", opacity: 0.68, latitudeOffset: 0.035, phase: 0.36, roll: 0.56 },
      { radius: 0.66, rows: 9, phraseWidth: 0.66, fontSize: 43, tint: "deep", opacity: 0.46, latitudeOffset: -0.025, phase: 0.68, roll: 0.72 },
    ];
    const layerParents = [outer, middle, inner];
    const layerMaterials = [whiteMaterial, violetMaterial, deepMaterial];
    layerSpecs.forEach((spec, index) => {
      const { mesh, geometry } = createSphericalTextLayer(spec, layerMaterials[index]);
      mesh.renderOrder = index;
      layerParents[index].add(mesh);
      geometries.push(geometry);
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = "typography-globe-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");
    root.appendChild(renderer.domElement);
    root.dataset.webgl = "true";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = reducedMotion.matches;
    const resize = () => {
      const bounds = root.getBoundingClientRect();
      const width = Math.max(1, Math.round(bounds.width));
      const height = Math.max(1, Math.round(bounds.height));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(root);
    resize();

    let frame = 0;
    let previousTime = 0;
    let elapsed = 0;
    let autoBlend = 1;
    let inViewport = false;
    let visible = false;
    const render = (time: number) => {
      frame = 0;
      if (!visible) return;
      const delta = Math.min((time - (previousTime || time)) / 1000, 0.04);
      previousTime = time;
      elapsed += delta;

      const drag = dragRef.current;
      if (!drag.active) {
        const damping = Math.exp(-3.8 * delta);
        drag.velocityX *= damping;
        drag.velocityY *= damping;
        globe.rotation.x = THREE.MathUtils.clamp(globe.rotation.x + drag.velocityY * delta * 60, -1.08, 1.08);
        globe.rotation.y += drag.velocityX * delta * 60;
        autoBlend += ((reducedMotionRef.current ? 0 : 1) - autoBlend) * (1 - Math.exp(-delta * 0.82));
        globe.rotation.y += delta * 0.105 * autoBlend;
        globe.rotation.x += Math.sin(elapsed * 0.31) * delta * 0.01 * autoBlend;
      } else {
        autoBlend = 0;
      }

      globe.position.y = reducedMotionRef.current ? 0 : Math.sin(elapsed * 0.68) * 0.022;
      renderer.render(scene, camera);
      frame = window.requestAnimationFrame(render);
    };
    const start = () => {
      if (!visible || frame) return;
      previousTime = 0;
      frame = window.requestAnimationFrame(render);
    };
    const stop = () => {
      if (!frame) return;
      window.cancelAnimationFrame(frame);
      frame = 0;
    };
    const onVisibilityChange = () => {
      visible = inViewport && !document.hidden;
      if (visible) start();
      else stop();
    };
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      visible = inViewport && !document.hidden;
      if (visible) start();
      else stop();
    }, { rootMargin: "80px" });
    visibilityObserver.observe(root);
    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotion.addEventListener("change", onMotionPreferenceChange);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotion.removeEventListener("change", onMotionPreferenceChange);
      visibilityObserver.disconnect();
      themeObserver.disconnect();
      resizeObserver.disconnect();
      groupRef.current = null;
      delete root.dataset.webgl;
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      [whiteTexture, violetTexture, deepTexture].forEach((texture) => texture.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    const root = rootRef.current;
    if (!root || !groupRef.current) return;
    root.setPointerCapture(event.pointerId);
    dragRef.current = { active: true, x: event.clientX, y: event.clientY, lastAt: performance.now(), velocityX: 0, velocityY: 0 };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const globe = groupRef.current;
    if (!drag.active || !globe) return;
    const now = performance.now();
    const elapsed = Math.max(8, now - drag.lastAt);
    const deltaX = event.clientX - drag.x;
    const deltaY = event.clientY - drag.y;
    const sensitivity = 0.0048;
    const stepX = deltaX * sensitivity;
    const stepY = deltaY * sensitivity;
    globe.rotation.y += stepX;
    globe.rotation.x = THREE.MathUtils.clamp(globe.rotation.x + stepY, -1.08, 1.08);
    drag.velocityX = (stepX / elapsed) * 16.67;
    drag.velocityY = (stepY / elapsed) * 16.67;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.lastAt = now;
  }

  function handlePointerUp() {
    dragRef.current.active = false;
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const globe = groupRef.current;
    if (!globe) return;
    const step = 0.18;
    if (event.key === "ArrowRight") globe.rotation.y += step;
    else if (event.key === "ArrowLeft") globe.rotation.y -= step;
    else if (event.key === "ArrowDown") globe.rotation.x = THREE.MathUtils.clamp(globe.rotation.x + step, -1.08, 1.08);
    else if (event.key === "ArrowUp") globe.rotation.x = THREE.MathUtils.clamp(globe.rotation.x - step, -1.08, 1.08);
    else return;
    event.preventDefault();
  }

  return (
    <div
      aria-label="Layered hollow 3D globe made from repeated PhD mentors and Buildemics typography. Drag in any direction or use the arrow keys to turn it."
      className="typography-globe"
      onKeyDown={handleKeyDown}
      onPointerCancel={handlePointerUp}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      ref={rootRef}
      role="group"
      tabIndex={0}
    >
      <img alt="" aria-hidden="true" className="typography-globe-fallback" src="/typography-globe-fallback.svg" />
      <span aria-hidden="true" className="typography-globe-fallback-copy">PHD MENTORS · BUILDEMICS · PHD MENTORS</span>
    </div>
  );
}
