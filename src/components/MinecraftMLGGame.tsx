"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { myStoryConfig, TOTAL_CHALLENGES } from "@/data/my-story";

type GameStatus = "playing" | "dead" | "won";

// --- Procedural Web Audio SFX (zero external audio files needed) ---
function playWaterSplashSfx() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const duration = 0.55;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      const env = Math.pow(1 - t, 1.8);
      data[i] = (Math.random() * 2 - 1) * env * 0.45;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1100, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(360, ctx.currentTime + 0.45);
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.65, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    noise.onended = () => ctx.close().catch(() => {});
  } catch {
    // Ignore audio errors if autoplay policy blocks
  }
}

function playFallThudSfx() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(140, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(34, ctx.currentTime + 0.22);

    gain.gain.setValueAtTime(0.55, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.26);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.27);
    osc.onended = () => ctx.close().catch(() => {});
  } catch {
    // Ignore
  }
}

function playPopSfx() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(860, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.11);
    osc.onended = () => ctx.close().catch(() => {});
  } catch {
    // Ignore
  }
}

// --- Procedural 16x16 Voxel Textures (NearestFilter) ---
function makePixelTexture(
  drawFn: (ctx: CanvasRenderingContext2D) => void,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext("2d")!;
  drawFn(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

function createGrassTopTexture(repeat = 80): THREE.CanvasTexture {
  const palette = ["#5ea832", "#6ab83b", "#4e9627", "#73c243", "#569f2d"];
  return makePixelTexture(
    (ctx) => {
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const idx = (x * 7 + y * 13 + ((x ^ y) % 5)) % palette.length;
          ctx.fillStyle = palette[idx];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    },
    repeat,
    repeat
  );
}

function createCobbleTexture(repeatX = 3, repeatY = 38): THREE.CanvasTexture {
  const grays = ["#7f7f7f", "#6a6a6a", "#929292", "#595959", "#858585"];
  return makePixelTexture(
    (ctx) => {
      ctx.fillStyle = "#525252";
      ctx.fillRect(0, 0, 16, 16);
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const isMortar = y % 4 === 0 || (x + (Math.floor(y / 4) % 2) * 3) % 6 === 0;
          if (isMortar) {
            ctx.fillStyle = "#484848";
          } else {
            ctx.fillStyle = grays[(x * 5 + y * 11) % grays.length];
          }
          ctx.fillRect(x, y, 1, 1);
        }
      }
    },
    repeatX,
    repeatY
  );
}

function createOakPlankTexture(repeatX = 5, repeatY = 5): THREE.CanvasTexture {
  const woods = ["#b8945f", "#a6824e", "#c4a06a", "#9e7a47"];
  return makePixelTexture(
    (ctx) => {
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          if (y % 4 === 0) {
            ctx.fillStyle = "#7a5c32";
          } else if (x === ((Math.floor(y / 4) * 7) % 16)) {
            ctx.fillStyle = "#8a6a3c";
          } else {
            ctx.fillStyle = woods[(x * 3 + y * 5) % woods.length];
          }
          ctx.fillRect(x, y, 1, 1);
        }
      }
    },
    repeatX,
    repeatY
  );
}

function createChestFrontTexture(): THREE.CanvasTexture {
  return makePixelTexture((ctx) => {
    ctx.fillStyle = "#a37032";
    ctx.fillRect(0, 0, 16, 16);
    // Dark wooden frame
    ctx.fillStyle = "#4a3014";
    ctx.fillRect(0, 0, 16, 2);
    ctx.fillRect(0, 14, 16, 2);
    ctx.fillRect(0, 0, 2, 16);
    ctx.fillRect(14, 0, 2, 16);
    // Lid seam
    ctx.fillStyle = "#2b1b0a";
    ctx.fillRect(1, 5, 14, 1);
    // Planks
    ctx.fillStyle = "#8c5c26";
    for (let y = 3; y < 14; y += 3) {
      ctx.fillRect(2, y, 12, 1);
    }
    // Silver/gold latch
    ctx.fillStyle = "#d8d8d8";
    ctx.fillRect(7, 4, 2, 4);
    ctx.fillStyle = "#787878";
    ctx.fillRect(7, 7, 2, 1);
  });
}

function createChestSideTexture(): THREE.CanvasTexture {
  return makePixelTexture((ctx) => {
    ctx.fillStyle = "#a37032";
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = "#4a3014";
    ctx.fillRect(0, 0, 16, 2);
    ctx.fillRect(0, 14, 16, 2);
    ctx.fillRect(0, 0, 2, 16);
    ctx.fillRect(14, 0, 2, 16);
    ctx.fillStyle = "#2b1b0a";
    ctx.fillRect(1, 5, 14, 1);
  });
}

function createWaterTexture(): THREE.CanvasTexture {
  const blues = ["#2563eb", "#3478f6", "#1d4ed8", "#4d90ff", "#2e6ce6"];
  return makePixelTexture(
    (ctx) => {
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = blues[(x * 3 + y * 9) % blues.length];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    },
    3,
    3
  );
}

// Pixel Heart SVG
function PixelHeart({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 9 9"
      className="h-4 w-4 sm:h-[18px] sm:w-[18px]"
      style={{ imageRendering: "pixelated" }}
      aria-hidden="true"
    >
      <path
        d="M1 2h2v1h1v1h1V3h1V2h2v3H7v1H6v1H5v1H4V7H3V6H2V5H1V2z"
        fill="#141414"
        transform="scale(1.02)"
      />
      <path
        d="M1 2h2v1h1v1h1V3h1V2h2v2H7v1H6v1H5v1H4V6H3V5H2V4H1V2z"
        fill={filled ? "#e52521" : "#2b2b2b"}
      />
      {filled && <rect x="2" y="2" width="1" height="1" fill="#ff9e9e" />}
    </svg>
  );
}

// Pixel Water Bucket SVG for Hotbar Slot 1
function PixelWaterBucketIcon({ hasWater }: { hasWater: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-8 w-8"
      style={{ imageRendering: "pixelated" }}
      aria-hidden="true"
    >
      {/* Bucket rim */}
      <rect x="3" y="3" width="10" height="2" fill="#9ea3a8" />
      <rect x="4" y="2" width="8" height="1" fill="#d0d4d8" />
      {/* Water inside */}
      {hasWater ? (
        <>
          <rect x="4" y="4" width="8" height="3" fill="#2d74f5" />
          <rect x="5" y="4" width="4" height="1" fill="#70b2ff" />
          <rect x="6" y="6" width="3" height="1" fill="#1d4ed8" />
        </>
      ) : (
        <rect x="4" y="4" width="8" height="2" fill="#4f5459" />
      )}
      {/* Iron bucket body */}
      <rect x="3" y="5" width="1" height="6" fill="#757a80" />
      <rect x="12" y="5" width="1" height="6" fill="#5e6368" />
      <rect x="4" y="7" width="8" height="5" fill="#b4b9be" />
      <rect x="4" y="7" width="2" height="5" fill="#d4d8dc" />
      <rect x="10" y="7" width="2" height="5" fill="#82878c" />
      <rect x="5" y="12" width="6" height="2" fill="#757a80" />
    </svg>
  );
}

interface MinecraftMLGGameProps {
  onNextChallenge?: () => void;
}

export function MinecraftMLGGame({ onNextChallenge }: MinecraftMLGGameProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<GameStatus>("playing");
  const [hearts, setHearts] = useState(10);
  const [hasWater, setHasWater] = useState(true);
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [hudToast, setHudToast] = useState<string | null>(null);
  const [lookPrompt, setLookPrompt] = useState<string | null>(null);
  const [clutchBanner, setClutchBanner] = useState(false);

  // Refs shared with Three.js loop
  const statusRef = useRef<GameStatus>("playing");
  const hasWaterRef = useRef(true);
  const respawnFnRef = useRef<(() => void) | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setHudToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setHudToast(null);
    }, 2200);
  }, []);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    hasWaterRef.current = hasWater;
  }, [hasWater]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // --- THREE.JS SCENE SETUP ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#78a7ff");
    scene.fog = new THREE.Fog("#78a7ff", 58, 138);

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
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    // --- LIGHTING (Bright Minecraft Daylight) ---
    const hemiLight = new THREE.HemisphereLight("#ffffff", "#5a8f3d", 1.15);
    hemiLight.position.set(0, 60, 0);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight("#fff8e7", 1.05);
    sunLight.position.set(35, 75, 28);
    scene.add(sunLight);

    // --- BLOCKY WHITE MINECRAFT CLOUDS ---
    const cloudsGroup = new THREE.Group();
    const cloudMat = new THREE.MeshBasicMaterial({
      color: "#ffffff",
      transparent: true,
      opacity: 0.92,
    });
    const cloudSpecs = [
      [-26, 48, -36, 16, 1.8, 8],
      [16, 51, -28, 22, 1.8, 10],
      [-38, 49, -12, 18, 1.8, 11],
      [30, 50, 18, 15, 1.8, 9],
      [0, 52, -52, 24, 1.8, 10],
      [-10, 49, 38, 20, 1.8, 9],
    ];
    cloudSpecs.forEach(([x, y, z, w, h, d]) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cloudMat);
      mesh.position.set(x, y, z);
      cloudsGroup.add(mesh);
    });
    scene.add(cloudsGroup);

    // --- 80x80 FLAT GRASS FIELD (top surface y = 0) ---
    const grassTopTex = createGrassTopTexture(80);
    const groundGeo = new THREE.BoxGeometry(80, 1, 80);
    const groundMat = new THREE.MeshLambertMaterial({ map: grassTopTex });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.position.set(0, -0.5, 0);
    scene.add(groundMesh);

    // --- 38-BLOCK HIGH COBBLESTONE TOWER + 5x5 OAK PLANK PLATFORM ---
    const TOWER_TOP_Y = 38;
    const cobbleTex = createCobbleTexture(3, 37);
    const shaftMesh = new THREE.Mesh(
      new THREE.BoxGeometry(3, 37, 3),
      new THREE.MeshLambertMaterial({ map: cobbleTex })
    );
    shaftMesh.position.set(0, 18.5, 0);
    scene.add(shaftMesh);

    const oakTex = createOakPlankTexture(5, 5);
    const platformMesh = new THREE.Mesh(
      new THREE.BoxGeometry(5, 1, 5),
      new THREE.MeshLambertMaterial({ map: oakTex })
    );
    platformMesh.position.set(0, TOWER_TOP_Y - 0.5, 0);
    scene.add(platformMesh);

    // Subtle oak corner posts on tower platform for visual framing
    const postTex = createOakPlankTexture(1, 1);
    const postMat = new THREE.MeshLambertMaterial({ map: postTex });
    [
      [-2.35, -2.35],
      [2.35, -2.35],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.35, 0.3), postMat);
      post.position.set(px, TOWER_TOP_Y + 0.175, pz);
      scene.add(post);
    });

    // --- WOODEN CHEST ON TOP PLATFORM (infinite Water Buckets) ---
    const chestGroup = new THREE.Group();
    const chestSideMat = new THREE.MeshLambertMaterial({
      map: createChestSideTexture(),
    });
    const chestFrontMat = new THREE.MeshLambertMaterial({
      map: createChestFrontTexture(),
    });
    const chestMaterials = [
      chestSideMat,
      chestSideMat,
      chestSideMat,
      chestSideMat,
      chestFrontMat, // +Z faces the player
      chestSideMat,
    ];
    const chestMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.92, 0.92),
      chestMaterials
    );
    chestMesh.userData = { interactType: "chest" };
    chestGroup.add(chestMesh);
    chestGroup.position.set(-1.7, TOWER_TOP_Y + 0.46, -1.4);
    scene.add(chestGroup);

    // --- RED MINECRAFT BED ON TOP PLATFORM (sets respawn point) ---
    const bedGroup = new THREE.Group();
    // Bed oak base
    const bedBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.28, 2.0),
      new THREE.MeshLambertMaterial({ color: "#9c7444" })
    );
    bedBase.position.set(0, 0.24, 0);
    bedBase.userData = { interactType: "bed" };
    bedGroup.add(bedBase);

    // 4 short wooden bed legs
    const legGeo = new THREE.BoxGeometry(0.18, 0.16, 0.18);
    const legMat = new THREE.MeshLambertMaterial({ color: "#7c5a32" });
    [
      [-0.4, -0.9],
      [0.4, -0.9],
      [-0.4, 0.9],
      [0.4, 0.9],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(lx, 0.08, lz);
      bedGroup.add(leg);
    });

    // Red wool blanket (front 1.45 blocks)
    const blanket = new THREE.Mesh(
      new THREE.BoxGeometry(1.02, 0.22, 1.45),
      new THREE.MeshLambertMaterial({ color: "#c62828" })
    );
    blanket.position.set(0, 0.46, 0.27);
    blanket.userData = { interactType: "bed" };
    bedGroup.add(blanket);

    // Crisp white pillow (head 0.55 blocks)
    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(1.02, 0.24, 0.55),
      new THREE.MeshLambertMaterial({ color: "#f5f5f5" })
    );
    pillow.position.set(0, 0.47, -0.72);
    pillow.userData = { interactType: "bed" };
    bedGroup.add(pillow);

    bedGroup.position.set(1.65, TOWER_TOP_Y, -1.2);
    scene.add(bedGroup);

    // --- FIRST-PERSON RIGHT-HAND WATER BUCKET VIEWMODEL ---
    const handGroup = new THREE.Group();
    const bucketIronMat = new THREE.MeshLambertMaterial({ color: "#b6bcc2" });
    const bucketRimMat = new THREE.MeshLambertMaterial({ color: "#8d9399" });
    const bucketWaterMat = new THREE.MeshBasicMaterial({ color: "#2d74f5" });

    const bucketBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.1, 0.24, 8),
      bucketIronMat
    );
    const bucketRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.155, 0.155, 0.035, 8),
      bucketRimMat
    );
    bucketRim.position.y = 0.115;

    const bucketWaterFill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.125, 0.125, 0.025, 8),
      bucketWaterMat
    );
    bucketWaterFill.position.y = 0.126;

    handGroup.add(bucketBody, bucketRim, bucketWaterFill);
    handGroup.position.set(0.46, -0.34, -0.68);
    handGroup.rotation.set(0.22, -0.32, 0.12);
    camera.add(handGroup);

    // --- 3x3 WATER SPLASH PUDDLE & PARTICLES ---
    const waterTex = createWaterTexture();
    const waterPuddle = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.12, 3.2),
      new THREE.MeshLambertMaterial({
        map: waterTex,
        transparent: true,
        opacity: 0.84,
      })
    );
    waterPuddle.visible = false;
    scene.add(waterPuddle);

    const splashParticles: Array<{
      mesh: THREE.Mesh;
      vx: number;
      vy: number;
      vz: number;
    }> = [];
    const particleGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
    const particleMat = new THREE.MeshBasicMaterial({ color: "#5fa8ff" });

    const spawnWaterSplash = (wx: number, wz: number) => {
      waterPuddle.position.set(wx, 0.06, wz);
      waterPuddle.visible = true;

      // Clear old particles
      splashParticles.forEach((p) => scene.remove(p.mesh));
      splashParticles.length = 0;

      for (let i = 0; i < 24; i++) {
        const mesh = new THREE.Mesh(particleGeo, particleMat);
        mesh.position.set(
          wx + (Math.random() - 0.5) * 1.4,
          0.2,
          wz + (Math.random() - 0.5) * 1.4
        );
        scene.add(mesh);
        splashParticles.push({
          mesh,
          vx: (Math.random() - 0.5) * 5.2,
          vy: 2.8 + Math.random() * 4.2,
          vz: (Math.random() - 0.5) * 5.2,
        });
      }
    };

    // --- PLAYER PHYSICS STATE ---
    const EYE_HEIGHT = 1.62;
    const player = {
      x: 0,
      y: TOWER_TOP_Y + EYE_HEIGHT,
      z: 0.75,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: 0, // facing +Z initially? Let's face +Z edge so player sees the drop, chest & bed
      pitch: -0.18,
      onGround: true,
      peakY: TOWER_TOP_Y,
      waterPlaced: false,
      handSwing: 0,
      walkTime: 0,
    };

    const keys: Record<string, boolean> = {};
    const raycaster = new THREE.Raycaster();
    const centerNDC = new THREE.Vector2(0, 0);

    const respawnPlayer = () => {
      player.x = 0;
      player.y = TOWER_TOP_Y + EYE_HEIGHT;
      player.z = 0.65;
      player.vx = 0;
      player.vy = 0;
      player.vz = 0;
      player.yaw = 0;
      player.pitch = -0.16;
      player.onGround = true;
      player.peakY = TOWER_TOP_Y;
      player.waterPlaced = false;
      player.handSwing = 0;

      waterPuddle.visible = false;
      splashParticles.forEach((p) => scene.remove(p.mesh));
      splashParticles.length = 0;

      bucketWaterFill.visible = true;
      hasWaterRef.current = true;
      statusRef.current = "playing";
      setHasWater(true);
      setHearts(10);
      setStatus("playing");
      setClutchBanner(false);
    };

    respawnFnRef.current = respawnPlayer;

    // --- INTERACTION (Chest / Bed) ---
    const getLookTarget = (): "chest" | "bed" | null => {
      raycaster.setFromCamera(centerNDC, camera);
      const hits = raycaster.intersectObjects([chestMesh, bedBase, blanket, pillow], false);
      if (hits.length > 0 && hits[0].distance <= 4.8) {
        return (hits[0].object.userData.interactType as "chest" | "bed") || null;
      }
      return null;
    };

    const triggerInteract = (): boolean => {
      const target = getLookTarget();
      if (target === "chest") {
        hasWaterRef.current = true;
        bucketWaterFill.visible = true;
        setHasWater(true);
        player.handSwing = 1;
        playPopSfx();
        showToast("Water Bucket grabbed from Chest");
        return true;
      }
      if (target === "bed") {
        playPopSfx();
        showToast("Respawn point set");
        return true;
      }
      return false;
    };

    // --- WATER BUCKET MLG CLUTCH ACTION ---
    const triggerWaterClutch = () => {
      if (statusRef.current !== "playing") return;

      // If standing on tower and looking at chest or bed, interact instead
      const feetY = player.y - EYE_HEIGHT;
      if (feetY >= TOWER_TOP_Y - 0.5) {
        if (triggerInteract()) return;
        showToast("Jump off the tower first, then Right-Click / F right before landing!");
        return;
      }

      if (!hasWaterRef.current) {
        showToast("No Water Bucket! Grab one from the Chest on top.");
        return;
      }

      player.handSwing = 1;

      // Allow placing water when <= 3.5 blocks above the grass ground (generous 4.0 for responsive 60fps feel)
      if (feetY <= 4.0 && feetY >= -0.2) {
        player.waterPlaced = true;
        hasWaterRef.current = false;
        bucketWaterFill.visible = false;
        setHasWater(false);

        spawnWaterSplash(player.x, player.z);
        playWaterSplashSfx();
        setClutchBanner(true);

        // Negate fall damage & land safely in water
        player.vy = 0;
        player.y = EYE_HEIGHT + 0.08;
        player.onGround = true;

        if (document.pointerLockElement === renderer.domElement) {
          document.exitPointerLock();
        }

        window.setTimeout(() => {
          statusRef.current = "won";
          setStatus("won");
        }, 1150);
      } else {
        showToast("Too high! Wait until just above the grass (<= 3.5 blocks)");
      }
    };

    // --- INPUT LISTENERS ---
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      keys[code] = true;

      if (code === "KeyF") {
        e.preventDefault();
        triggerWaterClutch();
      } else if (code === "KeyE") {
        e.preventDefault();
        if (statusRef.current === "playing") {
          triggerInteract();
        }
      } else if (code === "KeyR") {
        if (statusRef.current === "dead" || statusRef.current === "playing") {
          respawnPlayer();
        }
      } else if (code === "Space" && statusRef.current === "playing") {
        e.preventDefault();
        if (player.onGround) {
          player.vy = 8.6;
          player.onGround = false;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    let isDragging = false;
    const onMouseDown = (e: MouseEvent) => {
      if (statusRef.current !== "playing") return;

      if (e.button === 2) {
        e.preventDefault();
        triggerWaterClutch();
        return;
      }

      if (e.button === 0) {
        if (document.pointerLockElement === renderer.domElement) {
          triggerInteract();
        } else {
          // Try requesting pointer lock safely; also allow drag fallback
          isDragging = true;
          try {
            const lockResult = renderer.domElement.requestPointerLock?.() as
              | Promise<void>
              | undefined;
            if (lockResult && typeof lockResult.catch === "function") {
              lockResult.catch(() => {});
            }
          } catch {
            // Fallback to drag-look
          }
          triggerInteract();
        }
      }
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (statusRef.current !== "playing") return;
      if (document.pointerLockElement === renderer.domElement || isDragging) {
        const sensitivity = 0.0024;
        player.yaw -= e.movementX * sensitivity;
        player.pitch -= e.movementY * sensitivity;
        player.pitch = Math.max(-Math.PI / 2 + 0.05, Math.min(Math.PI / 2 - 0.05, player.pitch));
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const onPointerLockChange = () => {
      setIsPointerLocked(document.pointerLockElement === renderer.domElement);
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
    renderer.domElement.addEventListener("contextmenu", onContextMenu);

    // --- MAIN 60FPS GAME LOOP ---
    let lastTime = performance.now();
    let rafId = 0;
    let promptCheckTimer = 0;

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Drift blocky clouds slowly
      cloudsGroup.position.x = ((now * 0.0005) % 60) - 30;

      // Animate water puddle shimmer
      if (waterPuddle.visible) {
        waterTex.offset.y += dt * 0.45;
      }

      // Animate splash particles
      for (let i = splashParticles.length - 1; i >= 0; i--) {
        const p = splashParticles[i];
        p.vy -= 14 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        if (p.mesh.position.y < 0.08) {
          p.mesh.position.y = 0.08;
          p.vx *= 0.6;
          p.vz *= 0.6;
          p.vy = 0;
        }
      }

      if (statusRef.current === "playing" && !player.waterPlaced) {
        // Movement direction from yaw
        const forwardX = -Math.sin(player.yaw);
        const forwardZ = -Math.cos(player.yaw);
        const rightX = Math.cos(player.yaw);
        const rightZ = -Math.sin(player.yaw);

        let moveX = 0;
        let moveZ = 0;
        if (keys["KeyW"] || keys["ArrowUp"]) {
          moveX += forwardX;
          moveZ += forwardZ;
        }
        if (keys["KeyS"] || keys["ArrowDown"]) {
          moveX -= forwardX;
          moveZ -= forwardZ;
        }
        if (keys["KeyA"] || keys["ArrowLeft"]) {
          moveX -= rightX;
          moveZ -= rightZ;
        }
        if (keys["KeyD"] || keys["ArrowRight"]) {
          moveX += rightX;
          moveZ += rightZ;
        }

        const len = Math.hypot(moveX, moveZ);
        const speed = 5.4;
        if (len > 0) {
          moveX = (moveX / len) * speed;
          moveZ = (moveZ / len) * speed;
          player.walkTime += dt * 9;
        }

        const nextX = Math.max(-38, Math.min(38, player.x + moveX * dt));
        const nextZ = Math.max(-38, Math.min(38, player.z + moveZ * dt));

        // Prevent walking into the cobblestone shaft from the ground
        const feetYBefore = player.y - EYE_HEIGHT;
        if (
          feetYBefore < TOWER_TOP_Y - 0.5 &&
          Math.abs(nextX) < 1.85 &&
          Math.abs(nextZ) < 1.85
        ) {
          // Keep outside shaft
        } else {
          player.x = nextX;
          player.z = nextZ;
        }

        // Gravity (only accelerate downward when airborne or stepping off the edge)
        const onTowerBefore =
          Math.abs(player.x) <= 2.65 && Math.abs(player.z) <= 2.65;
        if (player.onGround && onTowerBefore && feetYBefore >= TOWER_TOP_Y - 0.5) {
          player.vy = 0;
          player.y = TOWER_TOP_Y + EYE_HEIGHT;
        } else {
          player.vy -= 26 * dt;
          player.y += player.vy * dt;
        }

        const feetY = player.y - EYE_HEIGHT;
        const onTowerXZ =
          Math.abs(player.x) <= 2.65 && Math.abs(player.z) <= 2.65;

        if (feetY > player.peakY) {
          player.peakY = feetY;
        }

        // Land on 5x5 oak tower platform
        if (onTowerXZ && feetY <= TOWER_TOP_Y && feetY >= TOWER_TOP_Y - 1.2 && player.vy <= 0) {
          player.y = TOWER_TOP_Y + EYE_HEIGHT;
          player.vy = 0;
          player.onGround = true;
          player.peakY = TOWER_TOP_Y;
        } else if (feetY <= 0) {
          // Hit the grass field!
          player.y = EYE_HEIGHT;
          player.vy = 0;
          player.onGround = true;

          const fallDistance = player.peakY;
          if (fallDistance >= 6 && !player.waterPlaced) {
            playFallThudSfx();
            setHearts(0);
            statusRef.current = "dead";
            setStatus("dead");
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
          }
          player.peakY = 0;
        } else {
          player.onGround = false;
        }
      }

      // Sync camera transform
      camera.position.set(player.x, player.y, player.z);
      camera.rotation.y = player.yaw;
      camera.rotation.x = player.pitch;

      // Animate right-hand Water Bucket bob & swing
      if (player.handSwing > 0) {
        player.handSwing = Math.max(0, player.handSwing - dt * 4.5);
      }
      const bobY = player.onGround ? Math.sin(player.walkTime) * 0.018 : 0;
      const swingOffset = Math.sin(player.handSwing * Math.PI) * 0.22;
      handGroup.position.set(
        0.46 - swingOffset * 0.4,
        -0.34 + bobY - swingOffset * 0.25,
        -0.68 - swingOffset * 0.5
      );
      handGroup.rotation.set(
        0.22 - swingOffset * 1.4,
        -0.32,
        0.12 + swingOffset * 0.4
      );

      // Periodic raycast check for Chest / Bed hover prompt
      promptCheckTimer += dt;
      if (promptCheckTimer > 0.12 && statusRef.current === "playing") {
        promptCheckTimer = 0;
        const target = getLookTarget();
        if (target === "chest") {
          setLookPrompt("Click / E · Grab Water Bucket");
        } else if (target === "bed") {
          setLookPrompt("Click / E · Set Respawn Point");
        } else {
          setLookPrompt(null);
        }
      }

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
      renderer.domElement.removeEventListener("contextmenu", onContextMenu);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [showToast]);

  return (
    <section
      aria-label="Challenge 01: Minecraft MLG Water Bucket Clutch"
      className="fixed inset-0 z-30 h-screen w-screen overflow-hidden bg-[#78a7ff] select-none"
    >
      {/* Full-Viewport Three.js WebGL Canvas */}
      <div ref={mountRef} className="h-full w-full cursor-crosshair" />

      {/* Classic Minimal Minecraft Crosshair */}
      {status === "playing" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-1/2 left-1/2 z-40 -translate-x-1/2 -translate-y-1/2"
        >
          <div className="relative h-5 w-5">
            <span className="absolute top-1/2 left-0 h-[2px] w-full -translate-y-1/2 bg-white mix-blend-difference" />
            <span className="absolute top-0 left-1/2 h-full w-[2px] -translate-x-1/2 bg-white mix-blend-difference" />
          </div>
        </div>
      )}

      {/* Subtle Click-to-Look Prompt when Pointer Not Locked */}
      {status === "playing" && !isPointerLocked && !clutchBanner && (
        <div className="pointer-events-none fixed top-24 left-1/2 z-40 -translate-x-1/2">
          <p className="bg-black/55 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#f4efe6] backdrop-blur-sm">
            Click anywhere to lock mouse · Jump off & Right-Click / F to Water Clutch
          </p>
        </div>
      )}

      {/* Look-At Interaction Prompt (Chest / Bed) */}
      {status === "playing" && lookPrompt && (
        <div className="pointer-events-none fixed top-[56%] left-1/2 z-40 -translate-x-1/2">
          <p className="bg-black/65 px-3.5 py-1 font-mono text-xs text-white">
            {lookPrompt}
          </p>
        </div>
      )}

      {/* Classic Minecraft HUD Toast ("Respawn point set", etc.) */}
      {hudToast && status === "playing" && (
        <div className="pointer-events-none fixed bottom-28 left-1/2 z-40 -translate-x-1/2">
          <p className="bg-black/60 px-4 py-1.5 font-mono text-xs text-[#f4efe6] drop-shadow">
            {hudToast}
          </p>
        </div>
      )}

      {/* Brief MLG Success Splash Text */}
      {clutchBanner && status === "playing" && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center">
          <p
            className="text-4xl font-semibold tracking-tight text-white sm:text-6xl"
            style={{
              fontFamily: "var(--font-editorial-serif), Georgia, serif",
              textShadow: "0 6px 32px rgba(0, 0, 0, 0.7)",
            }}
          >
            Water Clutch!
          </p>
        </div>
      )}

      {/* Classic Minecraft HUD: 10 Hearts + 9-Slot Hotbar + Minimal Control Guide */}
      {status !== "won" && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex flex-col items-center px-4">
          <div className="flex flex-col items-start">
            {/* 10 Classic Red Pixel Hearts */}
            <div className="mb-1.5 flex items-center gap-0.5">
              {Array.from({ length: 10 }).map((_, idx) => (
                <PixelHeart key={idx} filled={idx < hearts} />
              ))}
            </div>

            {/* 9-Slot Classic Minecraft Hotbar */}
            <div className="flex items-center border-2 border-[#373737] bg-[#1e1e1e]/85 p-0.5 shadow-lg">
              {Array.from({ length: 9 }).map((_, idx) => {
                const isSlotOne = idx === 0;
                return (
                  <div
                    key={idx}
                    className={`relative flex h-11 w-11 items-center justify-center sm:h-12 sm:w-12 ${
                      isSlotOne
                        ? "border-2 border-[#f4efe6] bg-white/15"
                        : "border border-[#4a4a4a]/80 bg-black/35"
                    }`}
                  >
                    {isSlotOne && <PixelWaterBucketIcon hasWater={hasWater} />}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tiny Unobtrusive Control Guide */}
          <p className="mt-2 font-mono text-[10px] tracking-[0.14em] text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
            WASD · Mouse · Space: Jump · Right-Click / F: Water Clutch · R: Respawn
          </p>
        </div>
      )}

      {/* Classic Minecraft "You Died!" Overlay */}
      {status === "dead" && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#5a0d0d]/70 px-6 text-center backdrop-blur-[2px]">
          <h2
            className="text-5xl font-bold tracking-tight text-white sm:text-6xl"
            style={{ textShadow: "0 4px 0 #3a0707" }}
          >
            You Died!
          </h2>
          <p className="mt-3 font-mono text-sm text-[#f4dcdc]">
            Season fell from a high place
          </p>

          <button
            type="button"
            onClick={() => respawnFnRef.current?.()}
            className="mt-8 border-2 border-white/80 bg-[#525252] px-8 py-3 font-mono text-sm font-semibold text-white shadow-[inset_0_-3px_0_#2b2b2b,inset_0_3px_0_#7d7d7d] transition-colors hover:bg-[#666666]"
          >
            Respawn on Tower (R)
          </button>
        </div>
      )}

      {/* Sleek Dark Editorial Victory Screen */}
      {status === "won" && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#050506]/95 px-6 text-center backdrop-blur-md">
          <p
            className="text-[11px] uppercase tracking-[0.26em] text-[#a8a298]"
            style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
          >
            {`CHALLENGE 01 OF 0${TOTAL_CHALLENGES} · COMPLETED`}
          </p>

          <h2
            className="mt-4 font-normal text-[#f4efe6]"
            style={{
              fontFamily: "var(--font-editorial-serif), Georgia, serif",
              fontSize: "clamp(3rem, 6.5vw, 5.4rem)",
              lineHeight: 1.04,
            }}
          >
            Challenge 01 Cleared!
          </h2>

          <p
            className="mt-4 max-w-[44ch] text-base leading-relaxed text-[#d6d0c6]"
            style={{
              fontFamily:
                "var(--font-space), var(--font-bengali), system-ui, sans-serif",
            }}
          >
            {onNextChallenge
              ? "Clean MLG Water Bucket Clutch. One final night highway escape stands between you and Season’s secret story."
              : "Clean MLG Water Bucket Clutch. You have unlocked direct access to Season’s hidden cinematic story."}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
            {onNextChallenge ? (
              <button
                type="button"
                onClick={onNextChallenge}
                className="inline-flex items-center gap-2 border border-[#f4efe6] bg-[#f4efe6] px-8 py-3.5 text-sm font-medium tracking-[0.06em] text-[#050506] transition-opacity hover:opacity-90"
                style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
              >
                <span>Proceed to Challenge 02 →</span>
              </button>
            ) : (
              <a
                href={myStoryConfig.secretStoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#f4efe6] bg-[#f4efe6] px-8 py-3.5 text-sm font-medium tracking-[0.06em] text-[#050506] transition-opacity hover:opacity-90"
                style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
              >
                <span>Unlock My Story →</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => respawnFnRef.current?.()}
              className="border-b border-[#a8a298]/60 pb-1 text-xs uppercase tracking-[0.18em] text-[#a8a298] transition-colors hover:border-[#f4efe6] hover:text-[#f4efe6]"
              style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
