"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { Volume2, VolumeX } from "lucide-react";
import { myStoryConfig, TOTAL_CHALLENGES } from "@/data/my-story";

type EscapeStatus = "intro" | "playing" | "crashed" | "won";

const LANES = [-4.5, -1.5, 1.5, 4.5];
const ESCAPE_DURATION = 20.0;

// --- Procedural Retro Synthwave + Engine + Siren + SFX Web Audio Engine ---
class ViceAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private bassTimer: number | null = null;
  private muted = false;
  private running = false;

  start() {
    if (this.running) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.45;
      this.masterGain.connect(this.ctx.destination);

      // Subtle low engine hum
      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = "sawtooth";
      this.engineOsc.frequency.value = 58;
      const engineFilter = this.ctx.createBiquadFilter();
      engineFilter.type = "lowpass";
      engineFilter.frequency.value = 180;
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0.12;
      this.engineOsc.connect(engineFilter);
      engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.masterGain);
      this.engineOsc.start();

      // Distant police siren (modulated in update())
      this.sirenOsc = this.ctx.createOscillator();
      this.sirenOsc.type = "sine";
      this.sirenOsc.frequency.value = 620;
      this.sirenGain = this.ctx.createGain();
      this.sirenGain.gain.value = 0.0;
      this.sirenOsc.connect(this.sirenGain);
      this.sirenGain.connect(this.masterGain);
      this.sirenOsc.start();

      // Subtle retro synthwave 8th-note bass pulse (C2 -> Ab1 -> Bb1 -> G1)
      const notes = [65.41, 65.41, 65.41, 65.41, 51.91, 51.91, 58.27, 49.0];
      let step = 0;
      this.bassTimer = window.setInterval(() => {
        if (!this.ctx || !this.masterGain || !this.running) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(notes[step % notes.length], now);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(420, now);
        filter.frequency.exponentialRampToValueAtTime(110, now + 0.16);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.2);
        step++;
      }, 210);

      this.running = true;
    } catch {
      // Ignore if audio blocked
    }
  }

  update(speedRatio: number, sirenIntensity: number, timeSec: number) {
    if (!this.ctx || !this.running) return;
    const now = this.ctx.currentTime;
    if (this.engineOsc) {
      this.engineOsc.frequency.setTargetAtTime(55 + speedRatio * 75, now, 0.08);
    }
    if (this.sirenOsc && this.sirenGain) {
      const wail = 600 + Math.sin(timeSec * 5.2) * 190;
      this.sirenOsc.frequency.setTargetAtTime(wail, now, 0.05);
      this.sirenGain.gain.setTargetAtTime(sirenIntensity * 0.045, now, 0.1);
    }
  }

  playWhoosh() {
    if (!this.ctx || !this.masterGain || this.muted) return;
    try {
      const now = this.ctx.currentTime;
      const dur = 0.26;
      const bufSize = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        const t = i / bufSize;
        data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.55;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1500, now);
      filter.frequency.exponentialRampToValueAtTime(240, now + dur);
      filter.Q.value = 1.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.01, now + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start(now);
    } catch {
      // Ignore
    }
  }

  playCrash() {
    if (!this.ctx || !this.masterGain || this.muted) return;
    try {
      const now = this.ctx.currentTime;
      const dur = 0.45;
      const bufSize = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.5);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(110, now + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.85, now);
      g.gain.exponentialRampToValueAtTime(0.005, now + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start(now);
    } catch {
      // Ignore
    }
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : 0.45, this.ctx.currentTime, 0.05);
    }
  }

  stop() {
    this.running = false;
    if (this.bassTimer !== null) {
      window.clearInterval(this.bassTimer);
      this.bassTimer = null;
    }
    try {
      this.engineOsc?.stop();
      this.sirenOsc?.stop();
      this.ctx?.close();
    } catch {
      // Ignore
    }
    this.ctx = null;
    this.masterGain = null;
    this.engineOsc = null;
    this.sirenOsc = null;
  }
}

// --- Procedural Wet Reflective 4-Lane Asphalt Texture ---
function createWetAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Deep rain-slicked dark asphalt
  ctx.fillStyle = "#0b0914";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle wet road sheen grain & vertical rain streaks
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const h = 4 + Math.random() * 18;
    const alpha = 0.02 + Math.random() * 0.045;
    ctx.fillStyle = `rgba(170, 140, 220, ${alpha})`;
    ctx.fillRect(x, y, 1.5, h);
  }

  // Outer magenta/warm neon shoulder strips
  ctx.fillStyle = "#ff2a85";
  ctx.fillRect(10, 0, 5, 512);
  ctx.fillRect(497, 0, 5, 512);

  // Double warm-gold center highway lines
  ctx.fillStyle = "#ffae34";
  ctx.fillRect(250, 0, 4, 512);
  ctx.fillRect(258, 0, 4, 512);

  // Dashed white lane dividers (Lane 1|2 and Lane 3|4)
  ctx.fillStyle = "rgba(244, 239, 230, 0.85)";
  for (let y = 24; y < 512; y += 128) {
    ctx.fillRect(132, y, 5, 64);
    ctx.fillRect(375, y, 5, 64);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 22);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// --- Sculpted 3D Player Retro Wedge Supercar ---
function buildPlayerSupercar(): {
  group: THREE.Group;
  wheels: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: "#140c24",
    metalness: 0.88,
    roughness: 0.18,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: "#1e1633",
    metalness: 0.7,
    roughness: 0.25,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#090712",
    metalness: 0.95,
    roughness: 0.08,
  });
  const tailGlowMat = new THREE.MeshBasicMaterial({ color: "#ff1644" });
  const headGlowMat = new THREE.MeshBasicMaterial({ color: "#fff2d6" });
  const exhaustGlowMat = new THREE.MeshBasicMaterial({ color: "#ff7a18" });
  const wheelMat = new THREE.MeshStandardMaterial({
    color: "#111116",
    roughness: 0.55,
  });
  const rimMat = new THREE.MeshBasicMaterial({ color: "#ff2a85" });

  // Lower sculpted chassis
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.44, 4.35), bodyMat);
  lowerBody.position.set(0, 0.46, 0);
  group.add(lowerBody);

  // Sloped retro wedge hood
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.28, 1.55), bodyMat);
  nose.position.set(0, 0.58, -1.35);
  nose.rotation.x = 0.14;
  group.add(nose);

  // Angled cockpit cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.44, 1.75), glassMat);
  cabin.position.set(0, 0.86, 0.1);
  group.add(cabin);

  // Rear engine deck
  const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.28, 1.3), trimMat);
  rearDeck.position.set(0, 0.72, 1.42);
  group.add(rearDeck);

  // Iconic Countach-style rear wing spoiler
  const wing = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.07, 0.42), bodyMat);
  wing.position.set(0, 1.06, 1.98);
  group.add(wing);
  [-0.78, 0.78].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.26), trimMat);
    strut.position.set(sx, 0.9, 1.96);
    group.add(strut);
  });

  // Incandescent crimson neon rear lightbar
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.12, 0.08), tailGlowMat);
  tailBar.position.set(0, 0.58, 2.18);
  group.add(tailBar);

  // Dual glowing exhaust pipes
  [-0.45, 0.45].forEach((ex) => {
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 0.22, 10),
      exhaustGlowMat
    );
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.3, 2.2);
    group.add(pipe);
  });

  // Twin crisp headlights on front bumper (no obstructing light cones in front of car)
  [-0.66, 0.66].forEach((hx) => {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.08), headGlowMat);
    lamp.position.set(hx, 0.52, -2.18);
    group.add(lamp);
  });

  // 4 Spinning wheels with subtle neon rim accent
  const wheels: THREE.Mesh[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.28, 14);
  const rimGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.3, 10);
  [
    [-0.98, 0.34, -1.32],
    [0.98, 0.34, -1.32],
    [-0.98, 0.34, 1.32],
    [0.98, 0.34, 1.32],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, wy, wz);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    w.add(rim);
    group.add(w);
    wheels.push(w);
  });

  return { group, wheels };
}

// --- Sculpted 3D Traffic & Police Cruisers ---
type ObstacleKind = "sedan" | "truck" | "police";

interface TrafficObstacle {
  group: THREE.Group;
  kind: ObstacleKind;
  lane: number;
  z: number;
  speed: number;
  width: number;
  length: number;
  nearMissed: boolean;
  redBar?: THREE.Mesh;
  blueBar?: THREE.Mesh;
}

function createTrafficMesh(kind: ObstacleKind): {
  group: THREE.Group;
  redBar?: THREE.Mesh;
  blueBar?: THREE.Mesh;
  width: number;
  length: number;
} {
  const group = new THREE.Group();
  const tailMat = new THREE.MeshBasicMaterial({ color: "#ff1e42" });
  const headMat = new THREE.MeshBasicMaterial({ color: "#e0f7ff" });
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#090a14",
    metalness: 0.9,
    roughness: 0.12,
  });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#121218", roughness: 0.6 });

  if (kind === "police") {
    // Classic Vice City Black & White Police Cruiser
    const blackMat = new THREE.MeshStandardMaterial({
      color: "#0d0f18",
      metalness: 0.75,
      roughness: 0.22,
    });
    const whiteMat = new THREE.MeshStandardMaterial({
      color: "#e6e8f0",
      metalness: 0.55,
      roughness: 0.25,
    });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.54, 4.4), blackMat);
    chassis.position.set(0, 0.52, 0);
    group.add(chassis);

    const doorStripe = new THREE.Mesh(new THREE.BoxGeometry(2.01, 0.42, 1.8), whiteMat);
    doorStripe.position.set(0, 0.54, 0.05);
    group.add(doorStripe);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.52, 2.0), glassMat);
    cabin.position.set(0, 1.0, 0.1);
    group.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.08, 1.9), whiteMat);
    roof.position.set(0, 1.28, 0.1);
    group.add(roof);

    // Flashing Red & Blue Police Lightbars
    const redMat = new THREE.MeshBasicMaterial({ color: "#ff1744" });
    const blueMat = new THREE.MeshBasicMaterial({ color: "#00b0ff" });
    const redBar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.26), redMat);
    redBar.position.set(-0.34, 1.4, 0.05);
    const blueBar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.26), blueMat);
    blueBar.position.set(0.34, 1.4, 0.05);
    group.add(redBar, blueBar);

    // Taillights & Headlights
    const rearL = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 0.08), tailMat);
    rearL.position.set(0, 0.6, 2.21);
    const frontL = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 0.08), headMat);
    frontL.position.set(0, 0.56, -2.21);
    group.add(rearL, frontL);

    return { group, redBar, blueBar, width: 2.0, length: 4.4 };
  }

  if (kind === "truck") {
    const truckMat = new THREE.MeshStandardMaterial({
      color: "#1b162e",
      metalness: 0.6,
      roughness: 0.32,
    });
    const cargoMat = new THREE.MeshStandardMaterial({
      color: "#2a2244",
      metalness: 0.45,
      roughness: 0.38,
    });
    const amberMat = new THREE.MeshBasicMaterial({ color: "#ffaa22" });

    const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.75, 4.4), cargoMat);
    cargo.position.set(0, 1.28, 0.45);
    group.add(cargo);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.25, 1.4), truckMat);
    cab.position.set(0, 0.96, -2.25);
    group.add(cab);

    const rearBar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 0.08), tailMat);
    rearBar.position.set(0, 0.62, 2.68);
    const topMarker = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.08), amberMat);
    topMarker.position.set(0, 2.08, 2.68);
    group.add(rearBar, topMarker);

    return { group, width: 2.15, length: 5.5 };
  }

  // Retro 80s Neon Sedan
  const sedanColors = ["#15384a", "#3d1538", "#1d2642", "#3b2316", "#163832"];
  const color = sedanColors[Math.floor(Math.random() * sedanColors.length)];
  const bodyMat = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.8,
    roughness: 0.2,
  });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.5, 4.1), bodyMat);
  chassis.position.set(0, 0.48, 0);
  group.add(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.46, 1.85), glassMat);
  cabin.position.set(0, 0.94, 0.08);
  group.add(cabin);

  const rearLights = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.12, 0.08), tailMat);
  rearLights.position.set(0, 0.56, 2.06);
  const frontLights = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.12, 0.08), headMat);
  frontLights.position.set(0, 0.52, -2.06);
  group.add(rearLights, frontLights);

  // Wheels
  const wGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.24, 10);
  [
    [-0.92, 0.3, -1.2],
    [0.92, 0.3, -1.2],
    [-0.92, 0.3, 1.2],
    [0.92, 0.3, 1.2],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wGeo, wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, wy, wz);
    group.add(w);
  });

  return { group, width: 1.9, length: 4.1 };
}

// --- Roadside 3D Neon-Rimmed Palm Tree ---
function buildPalmTree(side: -1 | 1): THREE.Group {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({
    color: "#2b1b2e",
    roughness: 0.75,
  });
  const frondMat = new THREE.MeshStandardMaterial({
    color: "#0f2e2c",
    emissive: "#ff2a85",
    emissiveIntensity: 0.16,
    roughness: 0.5,
  });

  // Slightly curved segmented trunk
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24 - i * 0.02, 0.28 - i * 0.02, 1.35, 7),
      trunkMat
    );
    seg.position.set(side * -0.16 * i, 0.65 + i * 1.25, 0);
    seg.rotation.z = side * 0.09;
    tree.add(seg);
  }

  // Fanned palm fronds at crown
  const crownX = side * -0.9;
  const crownY = 8.1;
  for (let a = 0; a < 7; a++) {
    const angle = (a / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 3.2), frondMat);
    frond.position.set(
      crownX + Math.sin(angle) * 1.3,
      crownY - 0.15,
      Math.cos(angle) * 1.3
    );
    frond.rotation.y = angle;
    frond.rotation.x = 0.26;
    tree.add(frond);
  }

  return tree;
}

interface ViceCityEscapeProps {
  onNextChallenge?: () => void;
}

export function ViceCityEscape({ onNextChallenge }: ViceCityEscapeProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<EscapeStatus>("intro");
  const [timeLeft, setTimeLeft] = useState(ESCAPE_DURATION);
  const [speedKmh, setSpeedKmh] = useState(190);
  const [nearMissFlash, setNearMissFlash] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [heatLabel, setHeatLabel] = useState("HEAT 01");

  const statusRef = useRef<EscapeStatus>("intro");
  const startFnRef = useRef<(() => void) | null>(null);
  const audioRef = useRef<ViceAudioEngine | null>(null);
  const steerInputRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      audioRef.current?.setMuted(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const audio = new ViceAudioEngine();
    audioRef.current = audio;

    // --- THREE.JS SCENE + POST-PROCESSING UNREAL BLOOM ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b0417");
    scene.fog = new THREE.FogExp2("#120520", 0.0085);

    const camera = new THREE.PerspectiveCamera(
      62,
      container.clientWidth / container.clientHeight,
      0.1,
      360
    );
    camera.position.set(0, 3.0, 7.2);
    camera.lookAt(0, 1.1, -18);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth, container.clientHeight),
      0.58, // selective neon bloom strength
      0.42, // radius
      0.78 // threshold so wet road stays crisp & high-contrast
    );
    composer.addPass(bloomPass);

    // --- LIGHTING ---
    const hemiLight = new THREE.HemisphereLight("#ff6ec7", "#120624", 0.78);
    scene.add(hemiLight);

    const moonDir = new THREE.DirectionalLight("#c8a8ff", 0.72);
    moonDir.position.set(16, 58, 65);
    scene.add(moonDir);

    // Pulsing Red & Blue Police Siren Lights behind player car
    const sirenRedLight = new THREE.PointLight("#ff1744", 0, 18);
    sirenRedLight.position.set(-2.5, 2.6, 5.5);
    scene.add(sirenRedLight);

    const sirenBlueLight = new THREE.PointLight("#00b0ff", 0, 18);
    sirenBlueLight.position.set(2.5, 2.6, 5.5);
    scene.add(sirenBlueLight);

    // --- SYNTHWAVE SKY GRADIENT + RETRO SCAN-SLIT SUNSET SUN ---
    const skyGeo = new THREE.PlaneGeometry(420, 170);
    const skyMat = new THREE.ShaderMaterial({
      depthWrite: false,
      fog: false,
      uniforms: {},
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        void main() {
          vec3 bottomCol = vec3(0.18, 0.04, 0.25); // #2e0a40 warm magenta horizon
          vec3 midCol = vec3(0.09, 0.02, 0.16);
          vec3 topCol = vec3(0.03, 0.01, 0.07);    // #080312 deep midnight-violet
          vec3 col = mix(bottomCol, midCol, smoothstep(0.0, 0.42, vUv.y));
          col = mix(col, topCol, smoothstep(0.35, 1.0, vUv.y));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyBackdrop = new THREE.Mesh(skyGeo, skyMat);
    skyBackdrop.position.set(0, 56, -240);
    scene.add(skyBackdrop);

    // Huge Glowing Retro Sunset Sun with crisp horizontal scan-slits
    const sunGeo = new THREE.CircleGeometry(36, 48);
    const sunMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTime: { value: 0 },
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
        void main() {
          vec3 colBottom = vec3(1.0, 0.16, 0.52); // #ff2a85
          vec3 colTop = vec3(1.0, 0.62, 0.17);    // #ff9e2c
          vec3 col = mix(colBottom, colTop, vUv.y);
          // Horizontal retro scan-slits in lower half
          if (vUv.y < 0.56) {
            float stripes = sin((vUv.y * 44.0) - uTime * 0.6);
            float cut = smoothstep(-0.35, 0.15, stripes + (vUv.y - 0.22) * 1.6);
            if (cut < 0.2) discard;
          }
          gl_FragColor = vec4(col * 1.12, 1.0);
        }
      `,
    });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.set(0, 26, -225);
    scene.add(sunMesh);

    // --- SILHOUETTED MIAMI ART-DECO NEON SKYLINE TOWERS ---
    const skylineGroup = new THREE.Group();
    const towerMat = new THREE.MeshBasicMaterial({ color: "#070312", fog: false });
    const neonCyanMat = new THREE.MeshBasicMaterial({ color: "#00f0ff", fog: false });
    const neonPinkMat = new THREE.MeshBasicMaterial({ color: "#ff2a85", fog: false });
    const towerSpecs = [
      [-68, 42, 16, 1],
      [-50, 56, 13, 0],
      [-34, 34, 12, 1],
      [34, 38, 12, 0],
      [50, 58, 14, 1],
      [68, 44, 16, 0],
      [-86, 30, 14, 0],
      [86, 32, 14, 1],
    ];
    towerSpecs.forEach(([tx, th, tw, accent]) => {
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(tw, th, 10), towerMat);
      bldg.position.set(tx, th / 2 - 4, -210);
      skylineGroup.add(bldg);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(tw * 0.72, 0.55, 0.4),
        accent === 1 ? neonPinkMat : neonCyanMat
      );
      trim.position.set(tx, th - 6, -204.6);
      skylineGroup.add(trim);
    });
    scene.add(skylineGroup);

    // --- WET REFLECTIVE 4-LANE HIGHWAY + GUARDRAILS ---
    const roadTex = createWetAsphaltTexture();
    const roadMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(13.2, 260),
      new THREE.MeshStandardMaterial({
        map: roadTex,
        roughness: 0.52,
        metalness: 0.18,
      })
    );
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(0, 0, -90);
    scene.add(roadMesh);

    // Dark side ocean/ground shoulders
    const groundMat = new THREE.MeshStandardMaterial({
      color: "#070312",
      roughness: 0.45,
      metalness: 0.35,
    });
    const sideGround = new THREE.Mesh(new THREE.PlaneGeometry(240, 260), groundMat);
    sideGround.rotation.x = -Math.PI / 2;
    sideGround.position.set(0, -0.05, -90);
    scene.add(sideGround);

    // Metallic Highway Guardrails
    const railMat = new THREE.MeshStandardMaterial({
      color: "#221a35",
      metalness: 0.8,
      roughness: 0.25,
    });
    [-7.0, 7.0].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.65, 260), railMat);
      rail.position.set(rx, 0.38, -90);
      scene.add(rail);
    });

    // --- SCROLLING ROADSIDE PALM TREES & NEON STREETLAMPS ---
    const propsGroup: THREE.Group[] = [];
    const poleMat = new THREE.MeshStandardMaterial({ color: "#1c152b", metalness: 0.7 });
    const lampAmberMat = new THREE.MeshBasicMaterial({ color: "#ffb74d" });
    const lampPinkMat = new THREE.MeshBasicMaterial({ color: "#ff3399" });

    for (let i = 0; i < 14; i++) {
      const zPos = 15 - i * 18;
      const row = new THREE.Group();
      row.position.z = zPos;

      // Left & Right Palm Trees
      const leftPalm = buildPalmTree(-1);
      leftPalm.position.set(-10.2, 0, 0);
      const rightPalm = buildPalmTree(1);
      rightPalm.position.set(10.2, 0, 0);
      row.add(leftPalm, rightPalm);

      // Left & Right Streetlamps every slot
      [-7.4, 7.4].forEach((lx) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 6.2, 6), poleMat);
        pole.position.set(lx, 3.1, 4.5);
        row.add(pole);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.12), poleMat);
        arm.position.set(lx > 0 ? lx - 0.85 : lx + 0.85, 6.1, 4.5);
        row.add(arm);

        const bulb = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.12, 0.24),
          i % 2 === 0 ? lampAmberMat : lampPinkMat
        );
        bulb.position.set(lx > 0 ? lx - 1.5 : lx + 1.5, 6.02, 4.5);
        row.add(bulb);
      });

      scene.add(row);
      propsGroup.push(row);
    }

    // --- PLAYER 3D SUPERCAR ---
    const { group: playerCar, wheels: playerWheels } = buildPlayerSupercar();
    playerCar.position.set(1.5, 0, 0);
    scene.add(playerCar);

    // Subtle red taillight reflection pool under player car
    const playerRearLight = new THREE.PointLight("#ff1644", 1.2, 6);
    playerRearLight.position.set(0, 0.7, 2.7);
    playerCar.add(playerRearLight);

    // --- CRASH SPARK PARTICLES ---
    const sparks: Array<{
      mesh: THREE.Mesh;
      vx: number;
      vy: number;
      vz: number;
    }> = [];
    const sparkGeo = new THREE.BoxGeometry(0.11, 0.11, 0.28);
    const sparkMat = new THREE.MeshBasicMaterial({ color: "#ffae34" });

    const spawnCrashSparks = (cx: number, cz: number) => {
      sparks.forEach((s) => scene.remove(s.mesh));
      sparks.length = 0;
      for (let i = 0; i < 34; i++) {
        const mesh = new THREE.Mesh(sparkGeo, sparkMat);
        mesh.position.set(
          cx + (Math.random() - 0.5) * 1.4,
          0.6 + Math.random() * 0.5,
          cz - 1.4
        );
        scene.add(mesh);
        sparks.push({
          mesh,
          vx: (Math.random() - 0.5) * 11,
          vy: 2.5 + Math.random() * 7,
          vz: (Math.random() - 0.5) * 10,
        });
      }
    };

    // --- GAMEPLAY STATE ---
    const obstacles: TrafficObstacle[] = [];
    let playerX = 1.5;
    let playerVx = 0;
    let elapsed = 0;
    let spawnCooldown = 0.6;
    let timeScale = 1.0;
    let nearMissTimer = 0;
    let hudSyncTimer = 0;

    const clearObstacles = () => {
      obstacles.forEach((o) => scene.remove(o.group));
      obstacles.length = 0;
    };

    const spawnWave = (currentElapsed: number) => {
      // Escalating 20-second difficulty curve:
      // 0-7s: 1-2 traffic cars
      // 7-14s: Police Roadblocks (2 police cruisers blocking 2 lanes) + traffic
      // 14-20s (FINAL RUSH): Tight 2-3 lane waves (always leaving >= 1 escape lane)
      const availableLanes = [0, 1, 2, 3];
      for (let i = availableLanes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [availableLanes[i], availableLanes[j]] = [availableLanes[j], availableLanes[i]];
      }

      if (currentElapsed >= 7 && currentElapsed < 14 && Math.random() < 0.58) {
        // Police Roadblock: 2 adjacent or split cruisers
        const blocked = availableLanes.slice(0, 2);
        blocked.forEach((laneIdx) => {
          const { group, redBar, blueBar, width, length } = createTrafficMesh("police");
          const z = -148;
          group.position.set(LANES[laneIdx], 0, z);
          scene.add(group);
          obstacles.push({
            group,
            kind: "police",
            lane: laneIdx,
            z,
            speed: 18,
            width,
            length,
            nearMissed: false,
            redBar,
            blueBar,
          });
        });
        return;
      }

      const count =
        currentElapsed >= 14
          ? Math.random() < 0.62
            ? 3
            : 2
          : currentElapsed >= 7
          ? 2
          : Math.random() < 0.55
          ? 2
          : 1;

      const chosen = availableLanes.slice(0, count);
      chosen.forEach((laneIdx, idx) => {
        const kind: ObstacleKind =
          currentElapsed >= 14 && idx === 0
            ? "police"
            : Math.random() < 0.25
            ? "truck"
            : "sedan";
        const { group, redBar, blueBar, width, length } = createTrafficMesh(kind);
        const z = -148 - idx * (currentElapsed >= 14 ? 4 : 9);
        group.position.set(LANES[laneIdx], 0, z);
        scene.add(group);
        obstacles.push({
          group,
          kind,
          lane: laneIdx,
          z,
          speed: kind === "police" ? 16 : kind === "truck" ? 14 : 22,
          width,
          length,
          nearMissed: false,
          redBar,
          blueBar,
        });
      });
    };

    const startOrRetryEscape = () => {
      clearObstacles();
      sparks.forEach((s) => scene.remove(s.mesh));
      sparks.length = 0;

      playerX = 1.5;
      playerVx = 0;
      playerCar.position.set(playerX, 0, 0);
      playerCar.rotation.set(0, 0, 0);

      elapsed = 0;
      spawnCooldown = 0.55;
      timeScale = 1.0;
      statusRef.current = "playing";
      setStatus("playing");
      setTimeLeft(ESCAPE_DURATION);
      setSpeedKmh(195);
      setHeatLabel("HEAT 01");
      setNearMissFlash(false);

      audio.start();
    };

    startFnRef.current = startOrRetryEscape;

    // --- KEYBOARD CONTROLS ---
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "KeyA" || e.code === "ArrowLeft") {
        steerInputRef.current.left = true;
      } else if (e.code === "KeyD" || e.code === "ArrowRight") {
        steerInputRef.current.right = true;
      } else if (
        (e.code === "KeyR" || e.code === "Space") &&
        (statusRef.current === "crashed" || statusRef.current === "intro")
      ) {
        e.preventDefault();
        startOrRetryEscape();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "KeyA" || e.code === "ArrowLeft") {
        steerInputRef.current.left = false;
      } else if (e.code === "KeyD" || e.code === "ArrowRight") {
        steerInputRef.current.right = false;
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("resize", onResize);

    // --- 60FPS ANIMATION LOOP ---
    let lastTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      const rawDt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const dt = rawDt * timeScale;
      const tSec = now * 0.001;

      sunMat.uniforms.uTime.value = tSec;

      // Determine highway speed based on progress (0 -> 20s)
      const progress = Math.min(elapsed / ESCAPE_DURATION, 1);
      const highwaySpeed =
        statusRef.current === "playing"
          ? 56 + progress * 46 // 56 -> 102 world units/s
          : statusRef.current === "won"
          ? 34 // Smooth sunrise cruise
          : statusRef.current === "intro"
          ? 38 // Atmospheric attract-mode cruise
          : 0;

      // Scroll wet highway & roadside palm trees / streetlamps
      roadTex.offset.y -= highwaySpeed * dt * 0.085;
      propsGroup.forEach((row) => {
        row.position.z += highwaySpeed * dt;
        if (row.position.z > 24) {
          row.position.z -= 14 * 18;
        }
      });

      // Spin player supercar wheels
      playerWheels.forEach((w) => {
        w.rotation.x -= highwaySpeed * dt * 0.45;
      });

      // Pulsing Red/Blue Police Siren glare reflecting on the back of player car
      const sirenIntensity =
        statusRef.current === "playing"
          ? elapsed >= 14
            ? 1.0
            : elapsed >= 7
            ? 0.55
            : 0.2
          : 0.15;
      const redPulse = Math.max(0, Math.sin(tSec * 12));
      const bluePulse = Math.max(0, Math.sin(tSec * 12 + Math.PI));
      sirenRedLight.intensity = redPulse * 14 * sirenIntensity;
      sirenBlueLight.intensity = bluePulse * 14 * sirenIntensity;

      if (statusRef.current === "playing") {
        elapsed += rawDt;
        const remaining = Math.max(0, ESCAPE_DURATION - elapsed);

        // Smooth damped steering + chassis body-roll & drift yaw
        const steerDir =
          (steerInputRef.current.right ? 1 : 0) -
          (steerInputRef.current.left ? 1 : 0);
        const targetVx = steerDir * (14.5 + progress * 3.5);
        playerVx += (targetVx - playerVx) * Math.min(1, rawDt * 14);
        playerX = Math.max(-5.15, Math.min(5.15, playerX + playerVx * rawDt));

        playerCar.position.x = playerX;
        playerCar.rotation.z = -playerVx * 0.014; // Realistic body roll
        playerCar.rotation.y = -playerVx * 0.011; // Subtle drift yaw

        // Spawn traffic & police roadblocks
        spawnCooldown -= rawDt;
        if (spawnCooldown <= 0 && remaining > 1.4) {
          spawnWave(elapsed);
          spawnCooldown =
            elapsed >= 14 ? 0.62 : elapsed >= 7 ? 0.8 : 0.98;
        }

        // Move obstacles & check collisions / near misses
        for (let i = obstacles.length - 1; i >= 0; i--) {
          const obs = obstacles[i];
          obs.z += (highwaySpeed - obs.speed) * dt;
          obs.group.position.z = obs.z;

          // Flash police lightbars
          if (obs.redBar && obs.blueBar) {
            const flash = Math.sin(tSec * 18 + i) > 0;
            (obs.redBar.material as THREE.MeshBasicMaterial).color.set(
              flash ? "#ff1744" : "#3a0612"
            );
            (obs.blueBar.material as THREE.MeshBasicMaterial).color.set(
              flash ? "#05203a" : "#00d4ff"
            );
          }

          // AABB Collision check (player car is ~1.88w x 4.2l centered at z=0)
          const dx = Math.abs(playerX - obs.group.position.x);
          const dz = Math.abs(obs.z);
          const hitW = (1.76 + obs.width) * 0.45;
          const hitL = (3.9 + obs.length) * 0.44;

          if (dx < hitW && dz < hitL) {
            // CRASH!
            statusRef.current = "crashed";
            timeScale = 0.22;
            spawnCrashSparks(playerX, 0);
            audio.playCrash();
            setStatus("crashed");
            break;
          }

          // Near-miss detection when passing cleanly right beside a car
          if (!obs.nearMissed && obs.z > 1.8 && dx < hitW + 1.15 && dx >= hitW) {
            obs.nearMissed = true;
            audio.playWhoosh();
            setNearMissFlash(true);
            nearMissTimer = 0.55;
          }

          if (obs.z > 24) {
            scene.remove(obs.group);
            obstacles.splice(i, 1);
          }
        }

        // Dynamic Chase Camera (FOV 60 -> 74 + high-speed micro-shake)
        const targetFov = 60 + progress * 14;
        camera.fov += (targetFov - camera.fov) * rawDt * 4;
        camera.updateProjectionMatrix();

        const shakeAmt = 0.015 + progress * 0.045;
        camera.position.x += (playerX * 0.62 - camera.position.x) * rawDt * 7;
        camera.position.y = 2.95 + (Math.random() - 0.5) * shakeAmt;
        camera.position.z = 7.1 + progress * 0.55;
        camera.lookAt(playerX * 0.45, 1.05, -24);

        // Update procedural audio engine
        audio.update(progress, sirenIntensity, tSec);

        // Update HUD timer/speed smoothly (~20Hz to keep React ultra-light)
        hudSyncTimer += rawDt;
        if (hudSyncTimer >= 0.05) {
          hudSyncTimer = 0;
          setTimeLeft(remaining);
          setSpeedKmh(Math.round(190 + progress * 155));
          if (elapsed >= 14) {
            setHeatLabel("FINAL RUSH");
          } else if (elapsed >= 7) {
            setHeatLabel("POLICE ROADBLOCKS");
          } else {
            setHeatLabel("HEAT 01");
          }
        }

        // Victory! Survived 20.0s!
        if (remaining <= 0) {
          statusRef.current = "won";
          timeScale = 0.45;
          clearObstacles();
          setTimeLeft(0);
          setStatus("won");
        }
      } else if (statusRef.current === "intro" || statusRef.current === "won") {
        // Gentle centered cruise
        playerCar.position.x += (0 - playerCar.position.x) * rawDt * 2;
        playerCar.rotation.z *= 0.92;
        playerCar.rotation.y *= 0.92;
        camera.position.x += (0 - camera.position.x) * rawDt * 2;
        camera.lookAt(0, 1.2, -26);
      }

      // Near-miss flash decay
      if (nearMissTimer > 0) {
        nearMissTimer -= rawDt;
        if (nearMissTimer <= 0) setNearMissFlash(false);
      }

      // Animate crash sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vy -= 18 * rawDt;
        s.mesh.position.x += s.vx * rawDt;
        s.mesh.position.y += s.vy * rawDt;
        s.mesh.position.z += s.vz * rawDt;
        if (s.mesh.position.y < 0.06) {
          s.mesh.position.y = 0.06;
          s.vy *= -0.35;
          s.vx *= 0.7;
          s.vz *= 0.7;
        }
      }

      composer.render();
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", onResize);
      audio.stop();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      aria-label="Challenge 02: Vice City Night Highway Escape"
      className="fixed inset-0 z-30 h-screen w-screen overflow-hidden bg-[#080312] select-none"
    >
      {/* Full-Viewport Three.js + UnrealBloomPass Canvas */}
      <div ref={mountRef} className="h-full w-full" />

      {/* Mobile Left / Right Invisible Touch Steering Zones */}
      {status === "playing" && (
        <div className="fixed inset-0 z-30 flex md:hidden">
          <div
            className="h-full w-1/2"
            onTouchStart={() => {
              steerInputRef.current.left = true;
            }}
            onTouchEnd={() => {
              steerInputRef.current.left = false;
            }}
          />
          <div
            className="h-full w-1/2"
            onTouchStart={() => {
              steerInputRef.current.right = true;
            }}
            onTouchEnd={() => {
              steerInputRef.current.right = false;
            }}
          />
        </div>
      )}

      {/* Minimal Clean HUD (Top-Left Countdown, Top-Right Speed & Mute) */}
      {status === "playing" && (
        <>
          <div className="pointer-events-none fixed top-24 left-6 z-40 sm:left-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#ff6ec7]">
              {heatLabel}
            </p>
            <p className="mt-0.5 font-mono text-4xl font-light tracking-[-0.03em] text-[#f4efe6] tabular-nums sm:text-5xl">
              {timeLeft.toFixed(1)}
              <span className="ml-1 text-lg text-[#a8a298]">s</span>
            </p>
          </div>

          <div className="fixed top-24 right-6 z-40 flex items-start gap-5 sm:right-10">
            <div className="pointer-events-none text-right">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#a8a298]">
                SPEED
              </p>
              <p className="mt-0.5 font-mono text-3xl font-light tracking-[-0.03em] text-[#f4efe6] tabular-nums sm:text-4xl">
                {speedKmh}
                <span className="ml-1 text-xs text-[#a8a298]">KM/H</span>
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? "Unmute synth audio" : "Mute synth audio"}
              className="mt-1 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#080312]/60 text-[#f4efe6] backdrop-blur-md transition-colors hover:border-[#ff2a85]"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4 text-[#a8a298]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#ff6ec7]" />
              )}
            </button>
          </div>

          {/* Near-Miss Micro-Flash */}
          {nearMissFlash && (
            <div className="pointer-events-none fixed top-[30%] left-1/2 z-40 -translate-x-1/2">
              <p className="font-mono text-xs uppercase tracking-[0.34em] text-[#ffb74d] drop-shadow-[0_0_16px_rgba(255,158,44,0.85)]">
                NEAR MISS
              </p>
            </div>
          )}

          {/* Tiny Bottom Steering Hint */}
          <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#d6d0c6]/70">
              A / D · ← / → TO STEER · SURVIVE 20 SECONDS
            </p>
          </div>
        </>
      )}

      {/* Brief Intro Overlay (Zero Clutter) */}
      {status === "intro" && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#080312]/72 px-6 text-center backdrop-blur-[3px]">
          <p
            className="text-[11px] uppercase tracking-[0.28em] text-[#ff6ec7]"
            style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
          >
            {`CHALLENGE 02 OF 0${TOTAL_CHALLENGES} · MIAMI NIGHTS`}
          </p>

          <h1
            className="mt-4 font-normal text-[#f4efe6]"
            style={{
              fontFamily: "var(--font-editorial-serif), Georgia, serif",
              fontSize: "clamp(2.8rem, 6.5vw, 5.2rem)",
              lineHeight: 1.04,
              textShadow: "0 8px 36px rgba(8, 3, 18, 0.85)",
            }}
          >
            {myStoryConfig.viceCityTitle}
          </h1>

          <p
            className="mt-5 max-w-[46ch] text-[16px] leading-[1.8] text-[#d6d0c6]"
            style={{
              fontFamily:
                "var(--font-bengali), var(--font-space), system-ui, sans-serif",
            }}
          >
            {myStoryConfig.viceCityMessage}
          </p>

          <button
            type="button"
            onClick={() => startFnRef.current?.()}
            className="mt-10 border border-[#f4efe6] bg-[#f4efe6] px-9 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#080312] transition-transform hover:scale-[1.03]"
            style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
          >
            START ESCAPE
          </button>

          <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#a8a298]">
            A / D or ← / → TO WEAVE THROUGH 4 LANES
          </p>
        </div>
      )}

      {/* Crash / Busted Overlay with Instant Retry */}
      {status === "crashed" && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#3a0714]/75 px-6 text-center backdrop-blur-[3px]">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#ff8aa8]">
            {`${(ESCAPE_DURATION - timeLeft).toFixed(1)}S SURVIVED · ${timeLeft.toFixed(1)}S LEFT`}
          </p>

          <h2
            className="mt-3 font-normal tracking-tight text-[#f4efe6]"
            style={{
              fontFamily: "var(--font-editorial-serif), Georgia, serif",
              fontSize: "clamp(3rem, 7vw, 5.6rem)",
              textShadow: "0 6px 32px rgba(255, 22, 68, 0.55)",
            }}
          >
            BUSTED · CRASHED
          </h2>

          <button
            type="button"
            onClick={() => startFnRef.current?.()}
            className="mt-9 border border-[#f4efe6] bg-[#f4efe6] px-9 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#080312] transition-transform hover:scale-[1.03]"
            style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
          >
            RETRY ESCAPE (R / SPACE)
          </button>
        </div>
      )}

      {/* Grand Finale Editorial Victory Reveal */}
      {status === "won" && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#050506]/88 px-6 text-center backdrop-blur-md">
          <p
            className="text-[11px] uppercase tracking-[0.28em] text-[#ff9e2c]"
            style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
          >
            {onNextChallenge
              ? `CHALLENGE 02 OF 0${TOTAL_CHALLENGES} · COMPLETED`
              : `ALL ${TOTAL_CHALLENGES} CHALLENGES CLEARED · WELCOME IN`}
          </p>

          <h2
            className="mt-4 font-normal text-[#f4efe6]"
            style={{
              fontFamily: "var(--font-editorial-serif), Georgia, serif",
              fontSize: "clamp(2.8rem, 6.5vw, 5.4rem)",
              lineHeight: 1.04,
            }}
          >
            {onNextChallenge
              ? "Challenge 02 Cleared!"
              : "All Challenges Cleared · Welcome In"}
          </h2>

          <p
            className="mt-4 max-w-[44ch] text-base leading-relaxed text-[#d6d0c6]"
            style={{
              fontFamily:
                "var(--font-space), var(--font-bengali), system-ui, sans-serif",
            }}
          >
            {onNextChallenge
              ? "You survived the Vice City night highway. One final sky-island parkour leap stands before the secret sanctuary."
              : "You survived the tower clutch and the Vice City night highway. The hidden chapter of Ahnaf Tahmid Season is now open."}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
            {onNextChallenge ? (
              <button
                type="button"
                onClick={onNextChallenge}
                className="inline-flex items-center gap-2 border border-[#f4efe6] bg-[#f4efe6] px-9 py-3.5 text-sm font-medium tracking-[0.06em] text-[#050506] shadow-[0_0_40px_rgba(255,42,133,0.35)] transition-transform hover:scale-[1.03]"
                style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
              >
                <span>Proceed to Challenge 03 →</span>
              </button>
            ) : (
              <a
                href={myStoryConfig.secretStoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#f4efe6] bg-[#f4efe6] px-9 py-3.5 text-sm font-medium tracking-[0.06em] text-[#050506] shadow-[0_0_40px_rgba(255,42,133,0.35)] transition-transform hover:scale-[1.03]"
                style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
              >
                <span>Enter My Story →</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => startFnRef.current?.()}
              className="border-b border-[#a8a298]/60 pb-1 text-xs uppercase tracking-[0.18em] text-[#a8a298] transition-colors hover:border-[#f4efe6] hover:text-[#f4efe6]"
              style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
            >
              Replay Highway
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
