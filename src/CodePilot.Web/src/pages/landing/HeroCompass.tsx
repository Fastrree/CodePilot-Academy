import { useEffect, useRef } from "react";
import type * as Three from "three";
import { globalTokens } from "../../design-tokens";
import styles from "./HeroCompass.module.css";

const token = (name: string) => Number.parseInt(globalTokens[name].replace("#", ""), 16);

function tokenRgba(name: string, alpha: number): string {
  const hex = globalTokens[name].replace("#", "");
  const value = Number.parseInt(hex, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface Orbit {
  spinner: Three.Group;
  speed: number;
}

interface Arc {
  material: Three.LineBasicMaterial;
  phase: number;
}

/**
 * Signature hero visual: a slowly turning wireframe globe with orbiting
 * satellites, pulsing data arcs, a starfield and a soft core glow (Three.js).
 *
 * Progressive enhancement only:
 * - skipped entirely when the user prefers reduced motion (CSS rings remain);
 * - skipped when `matchMedia` is unavailable (e.g. jsdom tests);
 * - Three.js is loaded with a dynamic import so it never blocks the first paint;
 * - the canvas is appended only after the renderer exists, so WebGL failures
 *   leave no DOM residue and the CSS rings stay visible;
 * - pauses when off-screen or the tab is hidden and disposes every GPU resource.
 */
export function HeroCompass() {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const container = stage;
    if (typeof window.matchMedia !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    async function start() {
      try {
        const THREE = await import("three");
        if (cancelled) return;

        const canvas = document.createElement("canvas");
        canvas.className = styles.canvas;
        canvas.setAttribute("aria-hidden", "true");

        const renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        renderer.setClearColor(0x000000, 0);
        container.appendChild(canvas);

        const disposables: Array<{ dispose: () => void }> = [];
        const track = <T extends { dispose: () => void }>(item: T): T => {
          disposables.push(item);
          return item;
        };

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 90);
        camera.position.set(0, 0, 10.2);

        const root = new THREE.Group();
        scene.add(root);

        const world = new THREE.Group();
        root.add(world);

        // --- Wireframe globe lattice (latitudes + longitudes in one draw call)
        const radius = 2.02;
        const gridPositions: number[] = [];
        const latitudeRings = 6;
        for (let index = 1; index <= latitudeRings; index += 1) {
          const phi = -Math.PI / 2 + (Math.PI * index) / (latitudeRings + 1);
          const y = Math.sin(phi) * radius;
          const ringRadius = Math.cos(phi) * radius;
          const segments = 72;
          for (let step = 0; step < segments; step += 1) {
            const a0 = (step / segments) * Math.PI * 2;
            const a1 = ((step + 1) / segments) * Math.PI * 2;
            gridPositions.push(
              Math.cos(a0) * ringRadius,
              y,
              Math.sin(a0) * ringRadius,
              Math.cos(a1) * ringRadius,
              y,
              Math.sin(a1) * ringRadius,
            );
          }
        }
        const longitudeArcs = 12;
        for (let index = 0; index < longitudeArcs; index += 1) {
          const theta = (index / longitudeArcs) * Math.PI;
          const segments = 48;
          for (let step = 0; step < segments; step += 1) {
            const p0 = -Math.PI / 2 + (step / segments) * Math.PI;
            const p1 = -Math.PI / 2 + ((step + 1) / segments) * Math.PI;
            gridPositions.push(
              Math.cos(p0) * Math.cos(theta) * radius,
              Math.sin(p0) * radius,
              Math.cos(p0) * Math.sin(theta) * radius,
              Math.cos(p1) * Math.cos(theta) * radius,
              Math.sin(p1) * radius,
              Math.cos(p1) * Math.sin(theta) * radius,
            );
          }
        }
        const gridGeometry = track(new THREE.BufferGeometry());
        gridGeometry.setAttribute("position", new THREE.Float32BufferAttribute(gridPositions, 3));
        const gridMaterial = track(
          new THREE.LineBasicMaterial({
            color: token("color-brand-blue"),
            transparent: true,
            opacity: 0.4,
          }),
        );
        world.add(new THREE.LineSegments(gridGeometry, gridMaterial));

        // --- Vertex dots on a Fibonacci sphere
        const dotCount = 140;
        const dotPositions = new Float32Array(dotCount * 3);
        const goldenAngle = Math.PI * (3 - Math.sqrt(5));
        for (let index = 0; index < dotCount; index += 1) {
          const y = 1 - (index / (dotCount - 1)) * 2;
          const dotRadius = Math.sqrt(Math.max(0, 1 - y * y));
          const angle = goldenAngle * index;
          const shell = radius + 0.03;
          dotPositions[index * 3] = Math.cos(angle) * dotRadius * shell;
          dotPositions[index * 3 + 1] = y * shell;
          dotPositions[index * 3 + 2] = Math.sin(angle) * dotRadius * shell;
        }
        const dotsGeometry = track(new THREE.BufferGeometry());
        dotsGeometry.setAttribute("position", new THREE.BufferAttribute(dotPositions, 3));
        const dotsMaterial = track(
          new THREE.PointsMaterial({
            color: token("color-brand-sky"),
            size: 0.052,
            sizeAttenuation: true,
            transparent: true,
            opacity: 0.9,
          }),
        );
        world.add(new THREE.Points(dotsGeometry, dotsMaterial));

        // --- Inner faceted core
        const innerGeometry = track(new THREE.IcosahedronGeometry(1.08, 1));
        const innerMaterial = track(
          new THREE.MeshBasicMaterial({
            color: token("color-brand-sky"),
            wireframe: true,
            transparent: true,
            opacity: 0.16,
          }),
        );
        const inner = new THREE.Mesh(innerGeometry, innerMaterial);
        world.add(inner);

        const coreGeometry = track(new THREE.OctahedronGeometry(0.46, 0));
        const coreMaterial = track(
          new THREE.MeshBasicMaterial({
            color: token("color-flight-accent"),
            wireframe: true,
            transparent: true,
            opacity: 0.55,
          }),
        );
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        root.add(core);

        // --- Soft glow sprite behind the globe (generated radial texture)
        const glowCanvas = document.createElement("canvas");
        glowCanvas.width = 128;
        glowCanvas.height = 128;
        const context = glowCanvas.getContext("2d");
        if (context) {
          const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
          gradient.addColorStop(0, tokenRgba("color-flight-accent", 0.5));
          gradient.addColorStop(0.38, tokenRgba("color-brand-blue", 0.28));
          gradient.addColorStop(1, tokenRgba("color-flight-bg-deep", 0));
          context.fillStyle = gradient;
          context.fillRect(0, 0, 128, 128);
          const glowTexture = track(new THREE.CanvasTexture(glowCanvas));
          const glowMaterial = track(
            new THREE.SpriteMaterial({
              map: glowTexture,
              transparent: true,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              opacity: 0.9,
            }),
          );
          const glow = new THREE.Sprite(glowMaterial);
          glow.scale.set(7.6, 7.6, 1);
          glow.position.z = -1.4;
          root.add(glow);
        }

        // --- Orbit rings with moving satellites
        const orbits: Orbit[] = [];
        const addOrbit = (
          orbitRadius: number,
          colorToken: string,
          opacity: number,
          tiltX: number,
          tiltY: number,
          speed: number,
          startAngle: number,
        ) => {
          const orbitGroup = new THREE.Group();
          orbitGroup.rotation.set(tiltX, tiltY, 0);

          const ringGeometry = track(new THREE.TorusGeometry(orbitRadius, 0.008, 6, 200));
          const ringMaterial = track(
            new THREE.MeshBasicMaterial({ color: token(colorToken), transparent: true, opacity }),
          );
          orbitGroup.add(new THREE.Mesh(ringGeometry, ringMaterial));

          const spinner = new THREE.Group();
          const satelliteGeometry = track(new THREE.SphereGeometry(0.064, 14, 14));
          const satelliteMaterial = track(
            new THREE.MeshBasicMaterial({ color: token("color-flight-text") }),
          );
          const satellite = new THREE.Mesh(satelliteGeometry, satelliteMaterial);
          satellite.position.x = orbitRadius;
          spinner.add(satellite);
          spinner.rotation.z = startAngle;
          orbitGroup.add(spinner);
          world.add(orbitGroup);
          orbits.push({ spinner, speed });
        };
        addOrbit(2.62, "color-brand-sky", 0.5, Math.PI / 2.35, 0.28, 0.34, 0.4);
        addOrbit(2.95, "color-brand-blue", 0.52, Math.PI / 2.9, -0.62, -0.24, 2.1);
        addOrbit(3.3, "color-brand-sky", 0.28, Math.PI / 2.05, 0.95, 0.16, 4.2);

        // --- Pulsing data arcs above the surface
        const arcs: Arc[] = [];
        const arcPairs: Array<[[number, number, number], [number, number, number]]> = [
          [[0.55, 0.45, 0.7], [-0.6, 0.3, 0.74]],
          [[-0.7, 0.55, -0.45], [0.5, -0.2, -0.84]],
          [[0.15, 0.8, -0.58], [0.75, -0.5, 0.43]],
          [[-0.35, -0.75, 0.56], [0.8, 0.35, -0.48]],
        ];
        arcPairs.forEach(([startTuple, endTuple], index) => {
          const start = new THREE.Vector3(...startTuple).normalize().multiplyScalar(radius + 0.04);
          const end = new THREE.Vector3(...endTuple).normalize().multiplyScalar(radius + 0.04);
          const lift = radius + 0.75 + (index % 2) * 0.5;
          const control = start
            .clone()
            .add(end)
            .multiplyScalar(0.5)
            .normalize()
            .multiplyScalar(lift);
          const curve = new THREE.QuadraticBezierCurve3(start, control, end);
          const arcGeometry = track(new THREE.BufferGeometry().setFromPoints(curve.getPoints(36)));
          const arcMaterial = track(
            new THREE.LineBasicMaterial({
              color: token(index % 2 === 0 ? "color-brand-sky" : "color-brand-blue"),
              transparent: true,
              opacity: 0.45,
            }),
          );
          world.add(new THREE.Line(arcGeometry, arcMaterial));
          arcs.push({ material: arcMaterial, phase: index * 1.37 });
        });

        // --- Deterministic starfield
        const starCount = 260;
        const starPositions = new Float32Array(starCount * 3);
        let seed = 23;
        const random = () => {
          seed = (seed * 16807) % 2147483647;
          return (seed - 1) / 2147483646;
        };
        for (let index = 0; index < starCount; index += 1) {
          const vertical = random() * 2 - 1;
          const angle = random() * Math.PI * 2;
          const ring = Math.sqrt(Math.max(0, 1 - vertical * vertical));
          const distance = 7.5 + random() * 6.5;
          starPositions[index * 3] = Math.cos(angle) * ring * distance;
          starPositions[index * 3 + 1] = vertical * distance;
          starPositions[index * 3 + 2] = Math.sin(angle) * ring * distance;
        }
        const starsGeometry = track(new THREE.BufferGeometry());
        starsGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
        const starsMaterial = track(
          new THREE.PointsMaterial({
            color: token("color-brand-sky"),
            size: 0.045,
            sizeAttenuation: true,
            transparent: true,
            opacity: 0.55,
          }),
        );
        const stars = new THREE.Points(starsGeometry, starsMaterial);
        scene.add(stars);

        // --- Sizing
        const resize = () => {
          const rect = container.getBoundingClientRect();
          const width = Math.max(1, Math.round(rect.width));
          const height = Math.max(1, Math.round(rect.height));
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        };
        resize();

        const resizeObserver =
          typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : undefined;
        resizeObserver?.observe(container);
        if (!resizeObserver) {
          window.addEventListener("resize", resize);
        }

        // --- Visibility gating
        let inView = true;
        const intersectionObserver =
          typeof IntersectionObserver !== "undefined"
            ? new IntersectionObserver(
                (entries) => {
                  inView = entries.some((entry) => entry.isIntersecting);
                },
                { threshold: 0.05 },
              )
            : undefined;
        intersectionObserver?.observe(container);

        // --- Pointer parallax
        const target = { x: 0, y: 0 };
        const pointer = { x: 0, y: 0 };
        const handlePointerMove = (event: PointerEvent) => {
          target.x = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
          target.y = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        };
        window.addEventListener("pointermove", handlePointerMove, { passive: true });

        // --- Render loop
        let frame = 0;
        let last = performance.now();
        let elapsed = 0;
        const tick = (now: number) => {
          frame = requestAnimationFrame(tick);
          if (!inView || document.hidden) {
            last = now;
            return;
          }
          const delta = Math.min(0.05, Math.max(0, (now - last) / 1000));
          last = now;
          elapsed += delta;

          pointer.x += (target.x - pointer.x) * 0.045;
          pointer.y += (target.y - pointer.y) * 0.045;

          world.rotation.y += delta * 0.085;
          inner.rotation.y -= delta * 0.22;
          inner.rotation.x += delta * 0.08;
          core.rotation.y += delta * 0.4;
          core.rotation.x -= delta * 0.22;
          for (const orbit of orbits) {
            orbit.spinner.rotation.z += delta * orbit.speed;
          }
          for (const arc of arcs) {
            arc.material.opacity = 0.3 + 0.24 * Math.sin(elapsed * 0.9 + arc.phase);
          }
          stars.rotation.y -= delta * 0.012;
          root.rotation.y = pointer.x * 0.26 + Math.sin(elapsed * 0.13) * 0.07;
          root.rotation.x = pointer.y * 0.18;
          root.position.y = Math.sin(elapsed * 0.55) * 0.1;

          renderer.render(scene, camera);
          if (canvas.dataset.ready !== "true") {
            canvas.dataset.ready = "true";
          }
        };

        renderer.render(scene, camera);
        canvas.dataset.ready = "true";
        frame = requestAnimationFrame(tick);

        cleanup = () => {
          cancelAnimationFrame(frame);
          resizeObserver?.disconnect();
          intersectionObserver?.disconnect();
          if (!resizeObserver) {
            window.removeEventListener("resize", resize);
          }
          window.removeEventListener("pointermove", handlePointerMove);
          for (const item of disposables) {
            item.dispose();
          }
          renderer.dispose();
          renderer.forceContextLoss();
          canvas.remove();
        };
      } catch {
        // WebGL unavailable or the chunk failed to load: keep the CSS fallback.
      }
    }

    void start();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <div ref={stageRef} className={styles.stage} aria-hidden="true">
      <span className={styles.ringOuter} />
      <span className={styles.ringMid} />
      <span className={styles.ringInner} />
    </div>
  );
}
