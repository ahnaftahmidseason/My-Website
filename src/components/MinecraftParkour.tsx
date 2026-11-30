"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { myStoryConfig, TOTAL_CHALLENGES } from "@/data/my-story";

interface MinecraftParkourProps {
  onComplete: () => void;
}

interface IslandPlatform {
  id: number;
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  isCheckpoint?: boolean;
  isGoal?: boolean;
}

// 8 progressively rising Sky Islands leading to the Final Golden Portal
const ISLANDS: IslandPlatform[] = [
  { id: 1, x: 0, y: 0, z: 0, w: 4.5, d: 4.5, isCheckpoint: true },
  { id: 2, x: 0, y: 0.6, z: -6.2, w: 3.2, d: 3.2 },
  { id: 3, x: 2.2, y: 1.3, z: -12.0, w: 3.0, d: 3.0 },
  { id: 4, x: 0, y: 2.0, z: -18.2, w: 3.6, d: 3.6, isCheckpoint: true },
  { id: 5, x: -2.4, y: 2.8, z: -24.2, w: 2.8, d: 2.8 },
  { id: 6, x: 1.6, y: 3.6, z: -30.2, w: 2.8, d: 2.8 },
  { id: 7, x: 0, y: 4.3, z: -36.2, w: 3.0, d: 3.0 },
  { id: 8, x: 0, y: 5.0, z: -43.2, w: 5.5, d: 5.5, isGoal: true },
];

function makeVoxelTex(
  drawFn: (ctx: CanvasRenderingContext2D) => void,
  repX = 1,
  repY = 1
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext("2d")!;
  drawFn(ctx);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repX, repY);
  return tex;
}

function playPortalChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    [440, 554.37, 659.25, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.06);
      g.gain.setValueAtTime(0.14, ctx.currentTime + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.06 + 0.7);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.06);
      osc.stop(ctx.currentTime + i * 0.06 + 0.75);
    });
    window.setTimeout(() => ctx.close().catch(() => {}), 1200);
  } catch {
    // Ignore
  }
}

export function MinecraftParkour({ onComplete }: MinecraftParkourProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<"intro" | "playing" | "warping">("intro");
  const [currentIsland, setCurrentIsland] = useState(1);
  const [checkpointIsland, setCheckpointIsland] = useState(1);
  const [toast, setToast] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(false);

  const phaseRef = useRef<"intro" | "playing" | "warping">("intro");
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#1a1330");
    scene.fog = new THREE.FogExp2("#1f1638", 0.014);

    const camera = new THREE.PerspectiveCamera(
      75,
      container.clientWidth / container.clientHeight,
      0.1,
      200
    );
    camera.rotation.order = "YXZ";
    scene.add(camera);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // Warm Golden-Hour Twilight Lighting
    const hemi = new THREE.HemisphereLight("#ffd6a5", "#24193d", 1.15);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight("#ffdf9e", 1.1);
    dir.position.set(20, 45, -60);
    scene.add(dir);

    // Blocky Twilight Clouds Below & Above
    const cloudMat = new THREE.MeshBasicMaterial({
      color: "#d4b8e8",
      transparent: true,
      opacity: 0.28,
    });
    const clouds = new THREE.Group();
    [
      [-18, -8, -12, 16, 1.6, 10],
      [20, -10, -24, 22, 1.6, 12],
      [-14, 18, -32, 18, 1.6, 9],
      [16, 20, -15, 20, 1.6, 10],
      [0, -12, -46, 28, 1.6, 14],
    ].forEach(([cx, cy, cz, w, h, d]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cloudMat);
      m.position.set(cx, cy, cz);
      clouds.add(m);
    });
    scene.add(clouds);

    // Procedural Voxel Textures
    const stoneBrickTex = makeVoxelTex((ctx) => {
      ctx.fillStyle = "#5c596b";
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = "#413f4d";
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 8, 16, 1);
      ctx.fillRect(7, 0, 1, 8);
      ctx.fillRect(15, 8, 1, 8);
      ctx.fillStyle = "#706d82";
      ctx.fillRect(1, 1, 5, 2);
      ctx.fillRect(9, 9, 5, 2);
    }, 3, 3);

    const goldTex = makeVoxelTex((ctx) => {
      ctx.fillStyle = "#e6b84c";
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = "#f4d58d";
      ctx.fillRect(2, 2, 12, 3);
      ctx.fillStyle = "#b88626";
      ctx.fillRect(0, 14, 16, 2);
      ctx.fillRect(14, 0, 2, 16);
    }, 2, 2);

    const obsidianTex = makeVoxelTex((ctx) => {
      ctx.fillStyle = "#140d21";
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = "#2b1c45";
      ctx.fillRect(2, 3, 4, 4);
      ctx.fillRect(10, 9, 3, 4);
      ctx.fillStyle = "#3b265c";
      ctx.fillRect(3, 4, 2, 2);
    }, 1, 4);

    // Build Sky Islands
    ISLANDS.forEach((isl) => {
      const mat = new THREE.MeshLambertMaterial({
        map: isl.isCheckpoint || isl.isGoal ? goldTex : stoneBrickTex,
      });
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(isl.w, 1.0, isl.d),
        mat
      );
      mesh.position.set(isl.x, isl.y - 0.5, isl.z);
      scene.add(mesh);
    });

    // --- FINAL GOLDEN PORTAL ON ISLAND 8 ---
    const goal = ISLANDS[ISLANDS.length - 1];
    const portalGroup = new THREE.Group();
    const frameMat = new THREE.MeshLambertMaterial({ map: obsidianTex });
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.4, 0.65), frameMat);
    leftPillar.position.set(-1.55, 2.2, 0);
    const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.4, 0.65), frameMat);
    rightPillar.position.set(1.55, 2.2, 0);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.65, 0.65), frameMat);
    topBar.position.set(0, 4.4, 0);
    portalGroup.add(leftPillar, rightPillar, topBar);

    // Shimmering Golden Portal Core
    const portalCoreMat = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        void main() {
          vec2 p = vUv - 0.5;
          float r = length(p);
          float swirl = sin(r * 16.0 - uTime * 3.5 + atan(p.y, p.x) * 2.0) * 0.5 + 0.5;
          vec3 col = mix(vec3(0.75, 0.52, 0.16), vec3(1.0, 0.92, 0.68), swirl);
          float alpha = 0.72 + 0.25 * swirl;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const portalCore = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 3.85),
      portalCoreMat
    );
    portalCore.position.set(0, 2.1, 0);
    portalGroup.add(portalCore);

    const portalLight = new THREE.PointLight("#f4d58d", 4.5, 16);
    portalLight.position.set(0, 2.2, 1.2);
    portalGroup.add(portalLight);

    portalGroup.position.set(goal.x, goal.y, goal.z - 1.1);
    scene.add(portalGroup);

    // --- PLAYER PHYSICS ---
    const EYE_HEIGHT = 1.62;
    let activeCheckpoint = ISLANDS[0];
    const player = {
      x: 0,
      y: EYE_HEIGHT,
      z: 0.6,
      vy: 0,
      yaw: 0,
      pitch: -0.08,
      onGround: true,
    };

    const respawnAtCheckpoint = () => {
      player.x = activeCheckpoint.x;
      player.y = activeCheckpoint.y + EYE_HEIGHT;
      player.z = activeCheckpoint.z + 0.3;
      player.vy = 0;
      player.yaw = 0;
      player.pitch = -0.08;
      player.onGround = true;
    };

    const keys: Record<string, boolean> = {};
    let isDragging = false;

    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
      if (e.code === "Space" && phaseRef.current === "playing") {
        e.preventDefault();
        if (player.onGround) {
          player.vy = 9.4;
          player.onGround = false;
        }
      } else if (e.code === "KeyR" && phaseRef.current === "playing") {
        respawnAtCheckpoint();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const onMouseDown = () => {
      if (phaseRef.current !== "playing") return;
      isDragging = true;
      try {
        const res = renderer.domElement.requestPointerLock?.() as
          | Promise<void>
          | undefined;
        if (res && typeof res.catch === "function") {
          res.catch(() => {});
        }
      } catch {
        // Fallback drag look
      }
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (phaseRef.current !== "playing") return;
      if (document.pointerLockElement === renderer.domElement || isDragging) {
        player.yaw -= e.movementX * 0.0024;
        player.pitch = Math.max(
          -Math.PI / 2 + 0.08,
          Math.min(Math.PI / 2 - 0.08, player.pitch - e.movementY * 0.0024)
        );
      }
    };

    const onPointerLockChange = () => {
      setIsLocked(document.pointerLockElement === renderer.domElement);
    };

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("resize", onResize);
    document.addEventListener("pointerlockchange", onPointerLockChange);
    renderer.domElement.addEventListener("mousedown", onMouseDown);

    let lastTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      portalCoreMat.uniforms.uTime.value = now * 0.001;
      clouds.position.x = Math.sin(now * 0.00015) * 6;

      if (phaseRef.current === "playing") {
        const forwardX = -Math.sin(player.yaw);
        const forwardZ = -Math.cos(player.yaw);
        const rightX = Math.cos(player.yaw);
        const rightZ = -Math.sin(player.yaw);

        let mx = 0;
        let mz = 0;
        if (keys["KeyW"] || keys["ArrowUp"]) {
          mx += forwardX;
          mz += forwardZ;
        }
        if (keys["KeyS"] || keys["ArrowDown"]) {
          mx -= forwardX;
          mz -= forwardZ;
        }
        if (keys["KeyA"] || keys["ArrowLeft"]) {
          mx -= rightX;
          mz -= rightZ;
        }
        if (keys["KeyD"] || keys["ArrowRight"]) {
          mx += rightX;
          mz += rightZ;
        }

        const len = Math.hypot(mx, mz);
        const speed = keys["ShiftLeft"] || keys["ShiftRight"] ? 8.2 : 6.4;
        if (len > 0) {
          player.x += (mx / len) * speed * dt;
          player.z += (mz / len) * speed * dt;
        }

        // Gravity
        player.vy -= 24 * dt;
        player.y += player.vy * dt;

        const feetY = player.y - EYE_HEIGHT;
        let landed = false;

        for (const isl of ISLANDS) {
          const inX = Math.abs(player.x - isl.x) <= isl.w / 2 + 0.25;
          const inZ = Math.abs(player.z - isl.z) <= isl.d / 2 + 0.25;
          if (inX && inZ && feetY <= isl.y + 0.15 && feetY >= isl.y - 1.1 && player.vy <= 0) {
            player.y = isl.y + EYE_HEIGHT;
            player.vy = 0;
            player.onGround = true;
            landed = true;
            setCurrentIsland(isl.id);

            if (isl.isCheckpoint && isl.id > activeCheckpoint.id) {
              activeCheckpoint = isl;
              setCheckpointIsland(isl.id);
              setToast(`Checkpoint ${isl.id} reached`);
              window.setTimeout(() => setToast(null), 2000);
            }
            break;
          }
        }

        if (!landed) {
          player.onGround = false;
        }

        // Fall into void -> instant checkpoint respawn
        if (feetY < -10) {
          respawnAtCheckpoint();
        }

        // Check Final Golden Portal entry on Island 8
        const distPortalX = Math.abs(player.x - goal.x);
        const distPortalZ = Math.abs(player.z - (goal.z - 1.1));
        if (distPortalX < 1.55 && distPortalZ < 1.1 && feetY >= goal.y - 0.5) {
          phaseRef.current = "warping";
          setPhase("warping");
          playPortalChime();
          if (document.pointerLockElement === renderer.domElement) {
            document.exitPointerLock();
          }
          window.setTimeout(() => {
            onCompleteRef.current();
          }, 900);
        }
      }

      camera.position.set(player.x, player.y, player.z);
      camera.rotation.y = player.yaw;
      camera.rotation.x = player.pitch;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      renderer.domElement.removeEventListener("mousedown", onMouseDown);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      aria-label="Challenge 03: Sky Island Parkour"
      className="fixed inset-0 z-30 h-screen w-screen overflow-hidden bg-[#1a1330] select-none"
    >
      <div ref={mountRef} className="h-full w-full cursor-crosshair" />

      {/* Playing HUD */}
      {phase === "playing" && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed top-1/2 left-1/2 z-40 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="relative h-5 w-5">
              <span className="absolute top-1/2 left-0 h-[2px] w-full -translate-y-1/2 bg-white mix-blend-difference" />
              <span className="absolute top-0 left-1/2 h-full w-[2px] -translate-x-1/2 bg-white mix-blend-difference" />
            </div>
          </div>

          <div className="pointer-events-none fixed top-24 left-6 z-40 sm:left-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#f4d58d]">
              {`CHALLENGE 03 OF 0${TOTAL_CHALLENGES} · SKY PARKOUR`}
            </p>
            <p className="mt-1 font-mono text-2xl font-light text-[#f7f3ea]">
              {`ISLAND ${currentIsland} / ${ISLANDS.length}`}
            </p>
          </div>

          {!isLocked && (
            <div className="pointer-events-none fixed top-24 left-1/2 z-40 -translate-x-1/2">
              <p className="bg-black/55 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#f4efe6] backdrop-blur-sm">
                Click to look · Reach the Golden Portal on Island 8
              </p>
            </div>
          )}

          {toast && (
            <div className="pointer-events-none fixed bottom-16 left-1/2 z-40 -translate-x-1/2">
              <p className="bg-black/65 px-4 py-1.5 font-mono text-xs text-[#f4d58d]">
                {toast}
              </p>
            </div>
          )}

          <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#f4efe6]/80">
              {`WASD · Space: Jump · Shift: Sprint · R: Checkpoint ${checkpointIsland}`}
            </p>
          </div>
        </>
      )}

      {/* Intro Overlay */}
      {phase === "intro" && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#090612]/78 px-6 text-center backdrop-blur-[3px]">
          <p
            className="text-[11px] uppercase tracking-[0.28em] text-[#f4d58d]"
            style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
          >
            {`FINAL CHALLENGE · 03 OF 0${TOTAL_CHALLENGES}`}
          </p>
          <h1
            className="mt-4 font-normal text-[#f7f3ea]"
            style={{
              fontFamily: "var(--font-editorial-serif), Georgia, serif",
              fontSize: "clamp(2.8rem, 6.5vw, 5.2rem)",
              lineHeight: 1.04,
            }}
          >
            {myStoryConfig.parkourTitle}
          </h1>
          <p
            className="mt-5 max-w-[44ch] text-[16px] leading-[1.8] text-[#d6d0c6]"
            style={{
              fontFamily:
                "var(--font-bengali), var(--font-space), system-ui, sans-serif",
            }}
          >
            {myStoryConfig.parkourMessage}
          </p>
          <button
            type="button"
            onClick={() => setPhase("playing")}
            className="mt-10 border border-[#f4d58d] bg-[#f4d58d] px-9 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#050507] transition-transform hover:scale-[1.03]"
            style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
          >
            BEGIN ASCENT
          </button>
        </div>
      )}

      {/* 0.9s Luminous Gold-to-Obsidian Portal Flash */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-50 transition-opacity duration-[900ms] ease-out ${
          phase === "warping" ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "radial-gradient(circle at 50% 50%, #fff4cc 0%, #f4d58d 38%, #050507 100%)",
        }}
      />
    </section>
  );
}
