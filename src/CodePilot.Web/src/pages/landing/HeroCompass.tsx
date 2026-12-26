import { useEffect, useRef } from "react";
import { globalTokens } from "../../design-tokens";
import styles from "./HeroCompass.module.css";

const token = (name: string) => Number.parseInt(globalTokens[name].replace("#", ""), 16);

interface VoxelCell {
  col: number;
  row: number;
  accent: boolean;
}

/**
 * Block layout for a drafted "C#" monogram: a 5x7 C, a one-column gap, then a
 * 5x7 hash. Kept deterministic so the hero always draws the same mark.
 */
const VOXEL_CELLS: readonly VoxelCell[] = (() => {
  const cells: VoxelCell[] = [];
  const leftRows: Record<number, readonly number[]> = {
    0: [1, 2, 3],
    1: [0, 1],
    2: [0, 1],
    3: [0, 1],
    4: [0, 1],
    5: [0, 1],
    6: [1, 2, 3],
  };
  const hashRows: Record<number, readonly number[]> = {
    0: [1, 3],
    1: [1, 3],
    2: [0, 1, 2, 3, 4],
    3: [1, 3],
    4: [1, 3],
    5: [0, 1, 2, 3, 4],
    6: [1, 3],
  };
  for (let row = 0; row < 7; row += 1) {
    for (const col of leftRows[row] ?? []) {
      cells.push({ col, row, accent: false });
    }
    for (const local of hashRows[row] ?? []) {
      cells.push({ col: 6 + local, row, accent: true });
    }
  }
  return cells;
})();

/**
 * Signature hero visual: a floating voxel "C#" block monogram with a drafted
 * registration frame, drawn with Three.js on the cobalt blueprint sheet.
 *
 * Progressive enhancement only:
 * - skipped entirely when the user prefers reduced motion (the CSS drafting
 *   stage remains);
 * - skipped when `matchMedia` is unavailable (e.g. jsdom tests);
 * - Three.js is loaded with a dynamic import so it never blocks first paint;
 * - the canvas is appended only after the renderer exists, so WebGL failures
 *   leave no DOM residue;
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
      let canvas: HTMLCanvasElement | undefined;
      try {
        const THREE = await import("three");
        if (cancelled) return;

        canvas = document.createElement("canvas");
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
        const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
        camera.position.set(0, 0, 17);

        scene.add(
          new THREE.HemisphereLight(
            token("color-blueprint-text"),
            token("color-blueprint-bg-deep"),
            1.5,
          ),
        );
        const keyLight = new THREE.DirectionalLight(token("color-blueprint-text"), 2.4);
        keyLight.position.set(6, 9, 12);
        scene.add(keyLight);

        const root = new THREE.Group();
        scene.add(root);

        const world = new THREE.Group();
        world.position.set(0.4, 0.2, 0);
        root.add(world);

        // Voxel blocks: paper blocks for the C, highlighter blocks for the hash.
        const blockGeometry = track(new THREE.BoxGeometry(0.86, 0.86, 0.62));
        const edgesGeometry = track(new THREE.EdgesGeometry(blockGeometry));
        const edgeMaterial = track(
          new THREE.LineBasicMaterial({
            color: token("color-brand-navy"),
            transparent: true,
            opacity: 0.55,
          }),
        );
        const matrix = new THREE.Matrix4();

        const addBlocks = (cells: readonly VoxelCell[], colorToken: string) => {
          const material = track(
            new THREE.MeshStandardMaterial({
              color: token(colorToken),
              roughness: 0.82,
              metalness: 0.02,
            }),
          );
          const mesh = new THREE.InstancedMesh(blockGeometry, material, cells.length);
          cells.forEach((cell, index) => {
            const x = (cell.col - 5) * 1.04;
            const y = (3 - cell.row) * 1.04;
            const z = cell.accent ? -0.12 : 0.12;
            matrix.makeTranslation(x, y, z);
            mesh.setMatrixAt(index, matrix);
            const edges = new THREE.LineSegments(edgesGeometry, edgeMaterial);
            edges.position.set(x, y, z);
            world.add(edges);
          });
          mesh.instanceMatrix.needsUpdate = true;
          world.add(mesh);
        };

        addBlocks(
          VOXEL_CELLS.filter((cell) => !cell.accent),
          "color-paper-bg",
        );
        addBlocks(
          VOXEL_CELLS.filter((cell) => cell.accent),
          "color-highlight",
        );

        // Drafted registration frame with corner crosshairs.
        const frameVertices: number[] = [];
        const halfWidth = 6.05;
        const halfHeight = 4.35;
        const tick = 0.5;
        const line = (x1: number, y1: number, x2: number, y2: number) => {
          frameVertices.push(x1, y1, 0, x2, y2, 0);
        };
        line(-halfWidth, -halfHeight, halfWidth, -halfHeight);
        line(halfWidth, -halfHeight, halfWidth, halfHeight);
        line(halfWidth, halfHeight, -halfWidth, halfHeight);
        line(-halfWidth, halfHeight, -halfWidth, -halfHeight);
        for (const sx of [-1, 1]) {
          for (const sy of [-1, 1]) {
            const cx = sx * halfWidth;
            const cy = sy * halfHeight;
            line(cx - tick, cy, cx + tick, cy);
            line(cx, cy - tick, cx, cy + tick);
          }
        }
        const frameGeometry = track(new THREE.BufferGeometry());
        frameGeometry.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(frameVertices, 3),
        );
        const frameMaterial = track(
          new THREE.LineBasicMaterial({
            color: token("color-highlight"),
            transparent: true,
            opacity: 0.5,
          }),
        );
        const frame = new THREE.LineSegments(frameGeometry, frameMaterial);
        frame.position.z = -0.7;
        root.add(frame);

        // Sizing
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

        // Visibility gating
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

        // Pointer parallax
        const target = { x: 0, y: 0 };
        const pointer = { x: 0, y: 0 };
        const handlePointerMove = (event: PointerEvent) => {
          target.x = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
          target.y = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        };
        window.addEventListener("pointermove", handlePointerMove, { passive: true });

        // Render loop — calm oscillation, never an endless spin.
        let frameId = 0;
        let last = performance.now();
        let elapsed = 0;
        const tickFrame = (now: number) => {
          frameId = requestAnimationFrame(tickFrame);
          if (!inView || document.hidden) {
            last = now;
            return;
          }
          const delta = Math.min(0.05, Math.max(0, (now - last) / 1000));
          last = now;
          elapsed += delta;

          pointer.x += (target.x - pointer.x) * 0.05;
          pointer.y += (target.y - pointer.y) * 0.05;

          world.position.y = 0.2 + Math.sin(elapsed * 0.6) * 0.12;
          world.rotation.y = -0.34 + Math.sin(elapsed * 0.24) * 0.14 + pointer.x * 0.1;
          world.rotation.x = 0.14 + pointer.y * 0.08;
          root.rotation.y = pointer.x * 0.12;
          root.rotation.x = pointer.y * 0.06;
          frame.rotation.z = Math.sin(elapsed * 0.18) * 0.04;

          renderer.render(scene, camera);
          if (canvas && canvas.dataset.ready !== "true") {
            canvas.dataset.ready = "true";
          }
        };

        renderer.render(scene, camera);
        canvas.dataset.ready = "true";
        container.dataset.ready = "true";
        frameId = requestAnimationFrame(tickFrame);

        cleanup = () => {
          cancelAnimationFrame(frameId);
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
          canvas?.remove();
          delete container.dataset.ready;
        };
      } catch {
        // WebGL unavailable or the chunk failed to load: keep the CSS fallback.
        canvas?.remove();
        delete container.dataset.ready;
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
      <span className={styles.frame} />
      <span className={styles.cross} />
      <span className={styles.block} />
    </div>
  );
}
