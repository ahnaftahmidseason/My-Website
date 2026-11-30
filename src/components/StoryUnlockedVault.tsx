"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { myStoryConfig } from "@/data/my-story";

// --- Procedural Cinema Web Audio: Warm Ambient Pad Shimmer & Hans-Zimmer Warp Swell ---
function playSanctuaryHoverChord() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1800, now);
    filter.connect(ctx.destination);

    // Shimmering D-major-9 celestial chime
    [293.66, 440.0, 554.37, 659.25, 880.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.045);
      gain.gain.setValueAtTime(0.0001, now + i * 0.045);
      gain.gain.linearRampToValueAtTime(0.032, now + i * 0.045 + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0004, now + i * 0.045 + 1.15);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 1.2);
    });
    window.setTimeout(() => ctx.close().catch(() => {}), 1500);
  } catch {
    // Ignore if autoplay blocked
  }
}

function playCinematicHyperWarpSwell() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.005, now);
    master.gain.exponentialRampToValueAtTime(0.38, now + 0.72);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(4200, now + 1.05);
    filter.Q.value = 2.2;
    filter.connect(master);

    // Deep cinematic sub + warm brassy fifths + octave shimmer
    const voices: Array<[number, OscillatorType, number]> = [
      [36.71, "sawtooth", 1.0], // D1 sub
      [73.42, "sawtooth", 1.02], // D2
      [110.0, "sawtooth", 1.03], // A2
      [146.83, "triangle", 1.04], // D3
      [185.0, "triangle", 1.05], // F#3
      [220.0, "sine", 1.06], // A3
      [329.63, "sine", 1.08], // E4
      [587.33, "sine", 1.1], // D5 shimmer
    ];

    voices.forEach(([freq, type, mult]) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * mult, now + 1.3);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + 1.45);
    });

    window.setTimeout(() => ctx.close().catch(() => {}), 1650);
  } catch {
    // Ignore
  }
}

export function StoryUnlockedVault() {
  const webglMountRef = useRef<HTMLDivElement | null>(null);
  const portalBtnRef = useRef<HTMLButtonElement | null>(null);

  const [entryFlashDone, setEntryFlashDone] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [litSeals, setLitSeals] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isWarping, setIsWarping] = useState(false);
  const [warpWhiteFlash, setWarpWhiteFlash] = useState(false);
  const [showFallbackLink, setShowFallbackLink] = useState(false);

  // Refs shared with 60 FPS Three.js WebGL loop (zero React re-renders per frame)
  const hoveredRef = useRef(false);
  const warpingRef = useRef(false);
  const warpStartRef = useRef(0);
  const pointerNdcRef = useRef({ x: 0, y: 0 });
  const pointerPxRef = useRef({ x: -9999, y: -9999 });
  const btnSpringRef = useRef({ x: 0, y: 0, vx: 0, vy: 0 });

  // Choreographed Cinema Premiere Entrance
  useEffect(() => {
    const t0 = window.setTimeout(() => setEntryFlashDone(true), 80);
    const t1 = window.setTimeout(() => setRevealed(true), 240);
    const t2 = window.setTimeout(() => setLitSeals(1), 500);
    const t3 = window.setTimeout(() => setLitSeals(2), 780);
    const t4 = window.setTimeout(() => setLitSeals(3), 1060);
    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, []);

  // --- THREE.JS 3D CELESTIAL ASTROLABE + GLSL EVENT HORIZON + 3,600 3D STARDUST + UNREAL BLOOM ---
  useEffect(() => {
    const container = webglMountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#040406");
    scene.fog = new THREE.FogExp2("#040406", 0.022);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 180);
    camera.position.set(0, 0.1, 12.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    // Post-Processing Selective Unreal Bloom (high threshold so 3D metallic rings stay razor-sharp!)
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.42, // refined cinema glow, zero white blowout
      0.45, // tight luxurious halo
      0.82 // ONLY bright molten filaments & specular glints bloom
    );
    composer.addPass(bloomPass);

    // --- CINEMATIC STUDIO LIGHTING ---
    const ambient = new THREE.AmbientLight("#2a2218", 0.9);
    scene.add(ambient);

    const keyGoldLight = new THREE.PointLight("#ffe3a8", 24, 40);
    keyGoldLight.position.set(5, 6, 9);
    scene.add(keyGoldLight);

    const rimAmberLight = new THREE.PointLight("#d97b24", 18, 38);
    rimAmberLight.position.set(-6, -4, 7);
    scene.add(rimAmberLight);

    const backCoreLight = new THREE.PointLight("#f4d58d", 8, 22);
    backCoreLight.position.set(0, 0, -2.5);
    scene.add(backCoreLight);

    // --- 1. 3D SCULPTED GYROSCOPIC GOLDEN ASTROLABE PORTAL ---
    const astrolabeRoot = new THREE.Group();
    astrolabeRoot.position.set(0, -0.78, 0);
    astrolabeRoot.scale.setScalar(0.8);
    scene.add(astrolabeRoot);

    const brushedGoldMat = new THREE.MeshStandardMaterial({
      color: "#d4af5e",
      metalness: 0.96,
      roughness: 0.18,
      emissive: "#52350b",
      emissiveIntensity: 0.25,
    });

    const obsidianTitaniumMat = new THREE.MeshStandardMaterial({
      color: "#1b1922",
      metalness: 0.92,
      roughness: 0.2,
      emissive: "#21190f",
      emissiveIntensity: 0.15,
    });

    const moltenGoldFilamentMat = new THREE.MeshBasicMaterial({
      color: "#f4d58d",
    });

    const diamondNodeMat = new THREE.MeshBasicMaterial({
      color: "#fff4d1",
    });

    // Helper to build a precision astrological ring with perimeter notch studs
    const createAstrolabeRing = (
      radius: number,
      tube: number,
      mat: THREE.Material,
      studCount: number,
      withFilament: boolean
    ) => {
      const ringGroup = new THREE.Group();
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(radius, tube, 24, 128),
        mat
      );
      ringGroup.add(torus);

      if (withFilament) {
        const filament = new THREE.Mesh(
          new THREE.TorusGeometry(radius - tube * 1.65, 0.014, 10, 128),
          moltenGoldFilamentMat
        );
        ringGroup.add(filament);
      }

      // Precision jewel / astronomical tick studs around the ring
      const studGeo = new THREE.OctahedronGeometry(tube * 1.15, 0);
      for (let i = 0; i < studCount; i++) {
        const angle = (i / studCount) * Math.PI * 2;
        const stud = new THREE.Mesh(
          studGeo,
          i % 4 === 0 ? diamondNodeMat : brushedGoldMat
        );
        stud.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
        ringGroup.add(stud);
      }

      return ringGroup;
    };

    const ringOuter = createAstrolabeRing(3.55, 0.048, brushedGoldMat, 24, true);
    const ringMidA = createAstrolabeRing(2.92, 0.062, obsidianTitaniumMat, 16, true);
    const ringMidB = createAstrolabeRing(2.42, 0.036, brushedGoldMat, 12, false);
    const ringInner = createAstrolabeRing(1.88, 0.028, moltenGoldFilamentMat, 8, false);

    // Subtle initial 3D gyroscopic angles
    ringOuter.rotation.set(0.32, -0.25, 0);
    ringMidA.rotation.set(-0.48, 0.36, 0.2);
    ringMidB.rotation.set(0.62, 0.44, -0.15);
    ringInner.rotation.set(-0.22, -0.35, 0);

    astrolabeRoot.add(ringOuter, ringMidA, ringMidB, ringInner);

    // --- 2. CUSTOM GLSL VOLUMETRIC LIQUID-GOLD EVENT HORIZON CORE SHADER ---
    const coreShaderMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uHover: { value: 0 },
        uWarp: { value: 0 },
      },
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
        uniform float uHover;
        uniform float uWarp;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }
        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.05;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec2 uv = (vUv - 0.5) * 2.0;
          float r = length(uv);
          float angle = atan(uv.y, uv.x);

          // Hollow Black-Hole / Gargantua Accretion Ring (pitch-black center, razor-thin molten gold rim!)
          float swirl = fbm(vec2(r * 4.2 - uTime * (0.4 + uHover * 0.5), angle * 3.0 + uTime * 0.25));
          float ringRim = exp(-pow((r - 0.54) * 14.0, 2.0)) * (0.72 + swirl * 0.55);
          float secondaryRim = exp(-pow((r - 0.68) * 18.0, 2.0)) * (0.28 + swirl * 0.3);
          float softHalo = exp(-pow((r - 0.54) * 3.8, 2.0)) * (0.16 + uHover * 0.14);
          // Only fill center during actual Hyper-Warp click!
          float warpCore = smoothstep(0.65, 0.0, r) * uWarp * 1.4;

          vec3 champagne = vec3(0.96, 0.84, 0.56);
          vec3 moltenAmber = vec3(0.84, 0.48, 0.14);
          vec3 warmWhite = vec3(1.0, 0.95, 0.82);

          vec3 col = moltenAmber * (softHalo + secondaryRim);
          col += champagne * ringRim * (0.85 + uHover * 0.35);
          col += warmWhite * warpCore;

          // Keep the inner void dark so center button typography is 100% razor-sharp!
          float voidMask = smoothstep(0.32, 0.48, r) + uWarp;
          float alpha = clamp((ringRim + secondaryRim + softHalo + warpCore) * smoothstep(0.98, 0.68, r) * voidMask, 0.0, 0.95);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const corePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      coreShaderMat
    );
    corePlane.position.set(0, 0, -0.35);
    astrolabeRoot.add(corePlane);

    // --- 3. VOLUMETRIC GOLDEN ANAMORPHIC LIGHT FLARE BEHIND ASTROLABE ---
    const flareMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uHover: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uHover;
        void main() {
          vec2 p = vUv - 0.5;
          float hBeam = exp(-abs(p.y) * 42.0) * exp(-abs(p.x) * 4.2);
          float centerCut = smoothstep(0.06, 0.2, abs(p.x));
          vec3 col = vec3(0.95, 0.78, 0.44) * hBeam * centerCut * (0.28 + uHover * 0.35);
          gl_FragColor = vec4(col, hBeam * centerCut);
        }
      `,
    });
    const anamorphicFlare = new THREE.Mesh(new THREE.PlaneGeometry(24, 3.2), flareMat);
    anamorphicFlare.position.set(0, 0, -0.6);
    astrolabeRoot.add(anamorphicFlare);

    // --- 4. 3,600 TRUE 3D VOLUMETRIC GOLDEN STARDUST GALAXY (GLSL Points) ---
    const STAR_COUNT = 3600;
    const positions = new Float32Array(STAR_COUNT * 3);
    const colors = new Float32Array(STAR_COUNT * 3);
    const sizes = new Float32Array(STAR_COUNT);
    const phases = new Float32Array(STAR_COUNT);

    const palette = [
      new THREE.Color("#fffaf0"), // warm ivory
      new THREE.Color("#f4d58d"), // champagne gold
      new THREE.Color("#e8a848"), // molten amber
      new THREE.Color("#ffffff"), // diamond white
    ];

    for (let i = 0; i < STAR_COUNT; i++) {
      // Spiral + deep cylindrical tunnel distribution for breathtaking Hyper-Warp!
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.6 + Math.pow(Math.random(), 0.72) * 24.0;
      const z = (Math.random() - 0.82) * 76.0; // -62 to +14
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.78 - 0.4;
      positions[i * 3 + 2] = z;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = 1.2 + Math.random() * 3.8;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    starGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    starGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const starMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uWarp: { value: 0 },
      },
      vertexShader: `
        attribute float aSize;
        attribute float aPhase;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform float uWarp;

        void main() {
          vColor = color;
          vec3 pos = position;
          // Gentle galactic swirl
          float swirlAngle = uTime * (0.04 + uWarp * 0.35) + pos.z * 0.015;
          float cs = cos(swirlAngle);
          float sn = sin(swirlAngle);
          pos.xy = mat2(cs, -sn, sn, cs) * pos.xy;

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          float dist = max(1.0, -mvPos.z);
          float twinkle = 0.65 + 0.35 * sin(uTime * 1.8 + aPhase);
          vAlpha = twinkle * smoothstep(75.0, 8.0, dist);
          gl_PointSize = aSize * uPixelRatio * (18.0 / dist) * (1.0 + uWarp * 1.6);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float glow = pow(1.0 - d * 2.0, 2.2);
          gl_FragColor = vec4(vColor, glow * vAlpha);
        }
      `,
    });

    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);

    // --- POINTER & RESIZE EVENTS ---
    const onMouseMove = (e: MouseEvent) => {
      pointerPxRef.current.x = e.clientX;
      pointerPxRef.current.y = e.clientY;
      pointerNdcRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerNdcRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onMouseLeave = () => {
      pointerPxRef.current.x = -9999;
      pointerPxRef.current.y = -9999;
      pointerNdcRef.current.x = 0;
      pointerNdcRef.current.y = 0;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("resize", onResize);

    // --- 60 FPS CINEMA ANIMATION LOOP ---
    let hoverSmooth = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const tSec = now * 0.001;

      const targetHover = hoveredRef.current ? 1 : 0;
      hoverSmooth += (targetHover - hoverSmooth) * Math.min(1, dt * 4.5);

      const warpProgress = warpingRef.current
        ? Math.min((now - warpStartRef.current) / 1350, 1)
        : 0;
      const warpEase = warpProgress * warpProgress * warpProgress;

      // Update GLSL shader uniforms
      coreShaderMat.uniforms.uTime.value = tSec;
      coreShaderMat.uniforms.uHover.value = hoverSmooth;
      coreShaderMat.uniforms.uWarp.value = warpEase;
      flareMat.uniforms.uHover.value = hoverSmooth + warpEase * 1.5;
      starMat.uniforms.uTime.value = tSec;
      starMat.uniforms.uWarp.value = warpEase;

      // Dynamic Bloom boost on hover & warp (refined, never blown out!)
      bloomPass.strength = 0.4 + hoverSmooth * 0.22 + warpEase * 1.5;

      // Orbit the 3D Golden Key Lights so metallic rings shimmer continuously
      keyGoldLight.position.set(
        Math.cos(tSec * 0.45) * 7,
        Math.sin(tSec * 0.35) * 5 + 2,
        7.5
      );
      rimAmberLight.position.set(
        -Math.cos(tSec * 0.38) * 7,
        -Math.sin(tSec * 0.42) * 5,
        5.5
      );

      // Rotate the 4 3D Gyroscopic Astrolabe Rings
      const spinMult = 1 + hoverSmooth * 2.6 + warpEase * 14.0;
      if (hoverSmooth > 0.05 || warpingRef.current) {
        // Coaxially align the gyroscopic rings into a luminous tunnel on hover / warp!
        const alignLerp = Math.min(1, dt * (2.6 + warpEase * 8));
        ringOuter.rotation.x += (0 - ringOuter.rotation.x) * alignLerp;
        ringOuter.rotation.y += (0 - ringOuter.rotation.y) * alignLerp;
        ringMidA.rotation.x += (0 - ringMidA.rotation.x) * alignLerp;
        ringMidA.rotation.y += (0 - ringMidA.rotation.y) * alignLerp;
        ringMidB.rotation.x += (0 - ringMidB.rotation.x) * alignLerp;
        ringMidB.rotation.y += (0 - ringMidB.rotation.y) * alignLerp;
        ringInner.rotation.x += (0 - ringInner.rotation.x) * alignLerp;
        ringInner.rotation.y += (0 - ringInner.rotation.y) * alignLerp;
      } else {
        ringOuter.rotation.x = 0.32 + Math.sin(tSec * 0.32) * 0.16;
        ringOuter.rotation.y = -0.24 + Math.cos(tSec * 0.28) * 0.18;
        ringMidA.rotation.x = -0.46 + Math.cos(tSec * 0.4) * 0.24;
        ringMidA.rotation.y = 0.36 + Math.sin(tSec * 0.34) * 0.22;
        ringMidB.rotation.x = 0.58 + Math.sin(tSec * 0.52) * 0.28;
        ringMidB.rotation.y = 0.4 + Math.cos(tSec * 0.48) * 0.26;
        ringInner.rotation.x = -0.22 + Math.sin(tSec * 0.65) * 0.2;
        ringInner.rotation.y = -0.32 + Math.cos(tSec * 0.58) * 0.2;
      }
      ringOuter.rotation.z += dt * 0.14 * spinMult;
      ringMidA.rotation.z -= dt * 0.22 * spinMult;
      ringMidB.rotation.z += dt * 0.34 * spinMult;
      ringInner.rotation.z -= dt * 0.48 * spinMult;

      // Stream 3D stardust gently toward camera (and HYPER-SPEED during warp!)
      const posAttr = starGeo.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const starSpeed = 1.6 + hoverSmooth * 5.5 + warpEase * 95.0;
      for (let i = 0; i < STAR_COUNT; i++) {
        arr[i * 3 + 2] += starSpeed * dt;
        if (arr[i * 3 + 2] > 14) {
          arr[i * 3 + 2] -= 76;
        }
      }
      posAttr.needsUpdate = true;

      // Camera Parallax Orbit + Hover Dolly-In + Hyper-Warp Fly-Through!
      if (warpingRef.current) {
        // Rocket camera straight THROUGH the glowing 3D golden astrolabe portal!
        const targetZ = 12.8 - warpEase * 30.0;
        const targetFov = 48 + warpEase * 72;
        camera.position.x += (0 - camera.position.x) * dt * 6;
        camera.position.y += (-0.78 - camera.position.y) * dt * 6;
        camera.position.z = targetZ;
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
        camera.lookAt(0, -0.78, -24);
      } else {
        const targetCamX = pointerNdcRef.current.x * 1.15;
        const targetCamY = 0.05 - pointerNdcRef.current.y * 0.72;
        const targetCamZ = 12.8 - hoverSmooth * 1.65;
        camera.position.x += (targetCamX - camera.position.x) * dt * 3.2;
        camera.position.y += (targetCamY - camera.position.y) * dt * 3.2;
        camera.position.z += (targetCamZ - camera.position.z) * dt * 3.2;
        camera.lookAt(0, -0.35, 0);
      }

      // Magnetic Damped Spring Physics on Center Portal Button (within 120px)
      const btnEl = portalBtnRef.current;
      if (btnEl && !warpingRef.current) {
        const rect = btnEl.getBoundingClientRect();
        const bx = rect.left + rect.width / 2 - btnSpringRef.current.x;
        const by = rect.top + rect.height / 2 - btnSpringRef.current.y;
        const dist = Math.hypot(
          pointerPxRef.current.x - bx,
          pointerPxRef.current.y - by
        );
        let tx = 0;
        let ty = 0;
        if (dist < 120) {
          const pull = (1 - dist / 120) * 0.36;
          tx = (pointerPxRef.current.x - bx) * pull;
          ty = (pointerPxRef.current.y - by) * pull;
        }
        const ax = (tx - btnSpringRef.current.x) * 145 - btnSpringRef.current.vx * 14;
        const ay = (ty - btnSpringRef.current.y) * 145 - btnSpringRef.current.vy * 14;
        btnSpringRef.current.vx += ax * dt;
        btnSpringRef.current.vy += ay * dt;
        btnSpringRef.current.x += btnSpringRef.current.vx * dt;
        btnSpringRef.current.y += btnSpringRef.current.vy * dt;
        btnEl.style.transform = `translate3d(${btnSpringRef.current.x.toFixed(
          2
        )}px, ${btnSpringRef.current.y.toFixed(2)}px, 0)`;
      }

      composer.render();
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("resize", onResize);
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleEnterHover = () => {
    if (warpingRef.current) return;
    hoveredRef.current = true;
    setIsHovered(true);
    playSanctuaryHoverChord();
  };

  const handleLeaveHover = () => {
    hoveredRef.current = false;
    setIsHovered(false);
  };

  const handlePortalClick = () => {
    if (warpingRef.current) return;
    warpingRef.current = true;
    warpStartRef.current = performance.now();
    setIsWarping(true);
    playCinematicHyperWarpSwell();

    // Champagne flash peak at 0.85s -> fade to obsidian #030305 -> launch destination at 1.35s
    window.setTimeout(() => setWarpWhiteFlash(true), 820);
    window.setTimeout(() => {
      window.location.href = myStoryConfig.secretStoryUrl;
      window.setTimeout(() => setShowFallbackLink(true), 1200);
    }, 1350);
  };

  return (
    <section
      aria-label="Grand Unlock Sanctuary — Enter My Story"
      className="fixed inset-0 z-30 flex h-screen w-screen flex-col items-center justify-between overflow-hidden bg-[#040406] px-6 pt-24 pb-8 text-center select-none"
    >
      {/* Full-Viewport 3D WebGL Astrolabe + GLSL Nebula + 3,600 Stardust + UnrealBloom */}
      <div
        ref={webglMountRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />

      {/* Subtle 3% Cinema Film Grain + Soft Edge Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          background:
            "radial-gradient(circle at 50% 54%, transparent 28%, rgba(4, 4, 6, 0.72) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 opacity-[0.032] mix-blend-screen"
        style={{
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg viewBox=%270 0 200 200%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.85%27 numOctaves=%273%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")',
        }}
      />

      {/* TOP REGION: Three Conquered Seals + Editorial Premiere Header */}
      <div
        className="relative z-20 flex w-full max-w-3xl flex-col items-center transition-all duration-[1100ms] ease-out"
        style={{
          opacity: isWarping ? 0 : revealed ? 1 : 0,
          filter: isWarping
            ? "blur(10px)"
            : revealed
            ? "blur(0px)"
            : "blur(10px)",
          transform: isWarping
            ? "translateY(-28px) scale(0.96)"
            : revealed
            ? "translateY(0px)"
            : "translateY(20px)",
        }}
      >
        {/* 3 Conquered Diamond Seals + Razor-Thin Golden Hairline */}
        <div className="relative flex w-[280px] items-center justify-between sm:w-[340px]">
          <span
            aria-hidden="true"
            className="absolute top-[5px] left-1/2 h-px -translate-x-1/2 bg-gradient-to-r from-transparent via-[#f4d58d]/65 to-transparent transition-all duration-[1000ms] ease-out"
            style={{ width: revealed ? "290px" : "0px" }}
          />
          {[
            { idx: 1, label: "01 MLG" },
            { idx: 2, label: "02 VICE CITY" },
            { idx: 3, label: "03 PARKOUR" },
          ].map((seal) => {
            const active = litSeals >= seal.idx;
            return (
              <div
                key={seal.label}
                className="relative z-10 flex flex-col items-center gap-2"
              >
                <span
                  className={`h-2.5 w-2.5 rotate-45 border transition-all duration-500 ${
                    active
                      ? "scale-100 border-[#fff3cc] bg-[#f4d58d] shadow-[0_0_18px_rgba(244,213,141,0.95)]"
                      : "scale-75 border-[#b5a88a]/35 bg-[#040406]"
                  }`}
                />
                <span
                  className={`text-[9px] uppercase tracking-[0.24em] transition-colors duration-500 ${
                    active ? "text-[#f4d58d]" : "text-[#b5a88a]/40"
                  }`}
                  style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
                >
                  {seal.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Eyebrow */}
        <p
          className="mt-7 text-[10.5px] uppercase tracking-[0.28em] text-[#c4b494]"
          style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
        >
          ACCESS GRANTED · 3 / 3 CONQUERED
        </p>

        {/* Monumental Champagne-Gold Serif Headline */}
        <h1
          className="mt-2.5 bg-clip-text font-normal tracking-[-0.015em] text-transparent"
          style={{
            fontFamily: "var(--font-editorial-serif), Georgia, serif",
            fontSize: "clamp(3rem, 6.8vw, 6.2rem)",
            lineHeight: 1.0,
            backgroundImage:
              "linear-gradient(180deg, #fffdf8 0%, #f5efe4 52%, #d8b56c 100%)",
            filter: "drop-shadow(0 12px 36px rgba(4, 4, 6, 0.85))",
          }}
        >
          {myStoryConfig.vaultHeadline}
        </h1>
      </div>

      {/* CENTER REGION: Magnetic Portal Trigger Aligned Directly Inside the 3D Astrolabe Core */}
      <div className="relative z-20 my-auto flex items-center justify-center">
        <button
          ref={portalBtnRef}
          type="button"
          onClick={handlePortalClick}
          onMouseEnter={handleEnterHover}
          onMouseLeave={handleLeaveHover}
          aria-label="Enter My Secret Story Website"
          className={`group relative flex h-[176px] w-[176px] cursor-pointer items-center justify-center rounded-full outline-none transition-all duration-700 focus-visible:ring-1 focus-visible:ring-[#f4d58d] ${
            isWarping ? "pointer-events-none scale-[2.4] opacity-0" : "opacity-100"
          }`}
          style={{
            willChange: "transform",
            background: isHovered
              ? "radial-gradient(circle, rgba(28, 20, 10, 0.92) 0%, rgba(10, 8, 12, 0.94) 68%, rgba(5, 5, 7, 0.88) 100%)"
              : "radial-gradient(circle, rgba(14, 11, 14, 0.9) 0%, rgba(5, 5, 7, 0.92) 72%, rgba(5, 5, 7, 0.84) 100%)",
            backdropFilter: "blur(10px)",
            boxShadow: isHovered
              ? "0 0 55px rgba(244, 213, 141, 0.35), inset 0 0 26px rgba(244, 213, 141, 0.22)"
              : "0 0 32px rgba(0, 0, 0, 0.85), inset 0 0 18px rgba(244, 213, 141, 0.1)",
          }}
        >
          {/* Razor-thin etched hairline inner bezel */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border border-[#f4d58d]/45 transition-transform duration-700 group-hover:scale-105 group-hover:border-[#fff3cc]/80"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[10px] rounded-full border border-dashed border-[#f4d58d]/35 transition-transform duration-1000 group-hover:rotate-45 group-hover:border-[#f4d58d]/75"
          />

          {/* Core Portal Call-to-Action */}
          <span className="relative z-10 flex flex-col items-center justify-center">
            <span
              className="text-[9.5px] uppercase tracking-[0.32em] text-[#f4d58d]"
              style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
            >
              ENTER
            </span>
            <span
              className="mt-1.5 text-[22px] font-medium text-[#fffaf0] drop-shadow-[0_2px_14px_rgba(244,213,141,0.45)] transition-transform duration-300 group-hover:translate-x-0.5"
              style={{
                fontFamily:
                  "var(--font-bengali), var(--font-space), system-ui, sans-serif",
              }}
            >
              আমার গল্প →
            </span>
            <span
              className="mt-2 text-[8.5px] uppercase tracking-[0.26em] text-[#c4b494]/80"
              style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
            >
              6 YEARS · FILM
            </span>
          </span>
        </button>
      </div>

      {/* BOTTOM REGION: Heartfelt Bengali Passage + Film Premiere Metadata Footer */}
      <div
        className="relative z-20 flex w-full max-w-5xl flex-col items-center transition-all duration-[1100ms] ease-out"
        style={{
          opacity: isWarping ? 0 : revealed ? 1 : 0,
          filter: isWarping ? "blur(8px)" : revealed ? "blur(0px)" : "blur(8px)",
          transform: isWarping
            ? "translateY(20px)"
            : revealed
            ? "translateY(0px)"
            : "translateY(16px)",
        }}
      >
        <p
          className="max-w-[46ch] text-center text-[16px] leading-[1.82] text-[#d6d0c6]"
          style={{
            fontFamily:
              "var(--font-bengali), var(--font-space), system-ui, sans-serif",
            textShadow: "0 4px 20px rgba(4, 4, 6, 0.95)",
          }}
        >
          {myStoryConfig.vaultMessage}
        </p>

        {showFallbackLink && (
          <a
            href={myStoryConfig.secretStoryUrl}
            className="mt-4 border-b border-[#f4d58d]/70 pb-0.5 text-xs uppercase tracking-[0.22em] text-[#f4d58d]"
            style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
          >
            Open seasons-story.vercel.app →
          </a>
        )}

        {/* Whisper-Subtle Film Premiere Footer Metadata */}
        <div className="mt-6 flex w-full items-center justify-between border-t border-[#f4d58d]/12 pt-4 font-mono text-[9.5px] uppercase tracking-[0.22em] text-[#b5a88a]/65">
          <span>25.50° N · 88.95° E · FULBARI</span>
          <span className="hidden sm:inline">SEASON® PRIVATE ARCHIVE · 2020 — 2026</span>
          <span>PORTAL READY</span>
        </div>
      </div>

      {/* Initial 0.9s Luminous Gold-to-Obsidian Entry Flash */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-40 transition-opacity duration-[900ms] ease-out ${
          entryFlashDone ? "opacity-0" : "opacity-100"
        }`}
        style={{
          background:
            "radial-gradient(circle at 50% 50%, #fff6d6 0%, #f4d58d 34%, #040406 94%)",
        }}
      />

      {/* Hyper-Warp Peak Champagne Flash -> Obsidian Blackout */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-50 transition-all duration-[520ms] ease-in ${
          warpWhiteFlash ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "radial-gradient(circle at 50% 50%, #050505 0%, #030305 100%)",
        }}
      />
    </section>
  );
}
