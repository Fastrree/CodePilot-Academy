import { useEffect, useRef } from "react";
import styles from "./HeroCompass.module.css";

/**
 * Signature hero visual: a slowly rotating wireframe compass core (Three.js)
 * rendered as a decorative backdrop behind the flight plan card.
 *
 * Progressive enhancement only:
 * - skipped entirely when the user prefers reduced motion (CSS rings remain);
 * - skipped when `matchMedia` is unavailable (e.g. jsdom tests);
 * - Three.js is loaded with a dynamic import so it never blocks the first paint;
 * - WebGL failures fall back silently to the CSS rings;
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

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
        camera.position.set(0, 0, 8.2);

        const root = new THREE.Group();
        scene.add(root);

        const shellGeometry = new THREE.IcosahedronGeometry(1.95, 1);
        const shellMaterial = new THREE.MeshBasicMaterial({
          color: 0x3987f6,
          wireframe: true,
          transparent: true,
          opacity: 0.34,
        });
        const shell = new THREE.Mesh(shellGeometry, shellMaterial);
        root.add(shell);

        const coreGeometry = new THREE.IcosahedronGeometry(1.05, 0);
        const coreMaterial = new THREE.MeshBasicMaterial({
          color: 0x8cc8ff,
          wireframe: true,
          transparent: true,
          opacity: 0.5,
        });
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        root.add(core);

        const ringGeometry = new THREE.TorusGeometry(2.62, 0.008, 6, 144);
        const ringMaterialA = new THREE.MeshBasicMaterial({
          color: 0x8cc8ff,
          transparent: true,
          opacity: 0.55,
        });
        const ringA = new THREE.Mesh(ringGeometry, ringMaterialA);
        ringA.rotation.set(Math.PI / 2.15, 0.35, 0);
        root.add(ringA);

        const ringMaterialB = new THREE.MeshBasicMaterial({
          color: 0x3987f6,
          transparent: true,
          opacity: 0.62,
        });
        const ringB = new THREE.Mesh(ringGeometry, ringMaterialB);
        ringB.rotation.set(Math.PI / 3.2, -0.5, 0);
        ringB.scale.setScalar(0.82);
        root.add(ringB);

        // Deterministic waypoint cloud so the composition is stable across loads.
        const pointCount = 46;
        const pointPositions = new Float32Array(pointCount * 3);
        let seed = 9;
        const random = () => {
          seed = (seed * 16807) % 2147483647;
          return (seed - 1) / 2147483646;
        };
        for (let index = 0; index < pointCount; index += 1) {
          const vertical = random() * 2 - 1;
          const angle = random() * Math.PI * 2;
          const ringRadius = Math.sqrt(1 - vertical * vertical);
          const radius = 2.2 + random() * 0.75;
          pointPositions[index * 3] = Math.cos(angle) * ringRadius * radius;
          pointPositions[index * 3 + 1] = vertical * radius;
          pointPositions[index * 3 + 2] = Math.sin(angle) * ringRadius * radius;
        }
        const pointsGeometry = new THREE.BufferGeometry();
        pointsGeometry.setAttribute("position", new THREE.BufferAttribute(pointPositions, 3));
        const pointsMaterial = new THREE.PointsMaterial({
          color: 0x8cc8ff,
          size: 0.055,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.85,
        });
        const points = new THREE.Points(pointsGeometry, pointsMaterial);
        root.add(points);

        const beaconGeometry = new THREE.SphereGeometry(0.09, 18, 18);
        const beaconMaterial = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.92,
        });
        const beacon = new THREE.Mesh(beaconGeometry, beaconMaterial);
        root.add(beacon);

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
          typeof ResizeObserver !== "undefined"
            ? new ResizeObserver(resize)
            : undefined;
        resizeObserver?.observe(container);
        if (!resizeObserver) {
          window.addEventListener("resize", resize);
        }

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

        const target = { x: 0, y: 0 };
        const pointer = { x: 0, y: 0 };
        const handlePointerMove = (event: PointerEvent) => {
          target.x = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
          target.y = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        };
        window.addEventListener("pointermove", handlePointerMove, { passive: true });

        let frame = 0;
        let last = performance.now();
        const tick = (now: number) => {
          frame = requestAnimationFrame(tick);
          if (!inView || document.hidden) {
            last = now;
            return;
          }
          const delta = Math.min(0.05, Math.max(0, (now - last) / 1000));
          last = now;

          pointer.x += (target.x - pointer.x) * 0.04;
          pointer.y += (target.y - pointer.y) * 0.04;

          shell.rotation.y += delta * 0.16;
          shell.rotation.x = Math.sin(now * 0.00025) * 0.16;
          core.rotation.y -= delta * 0.24;
          core.rotation.x += delta * 0.06;
          ringA.rotation.z += delta * 0.1;
          ringB.rotation.z -= delta * 0.14;
          points.rotation.y += delta * 0.055;
          root.rotation.y = pointer.x * 0.2;
          root.rotation.x = pointer.y * 0.14;
          root.position.y = Math.sin(now * 0.0006) * 0.14;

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
          shellGeometry.dispose();
          shellMaterial.dispose();
          coreGeometry.dispose();
          coreMaterial.dispose();
          ringGeometry.dispose();
          ringMaterialA.dispose();
          ringMaterialB.dispose();
          pointsGeometry.dispose();
          pointsMaterial.dispose();
          beaconGeometry.dispose();
          beaconMaterial.dispose();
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
      <span className={styles.ringInner} />
    </div>
  );
}
