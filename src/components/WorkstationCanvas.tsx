"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { FINISH_MATERIALS } from "@/domain/bomEngine";
import type { CameraPreset, DeskConfiguration, Locale } from "@/domain/types";
import type { FormWerkDictionary } from "@/i18n/dictionaries";
import { Layers, Move3d, Sparkles } from "lucide-react";

interface WorkstationCanvasProps {
  readonly dict: FormWerkDictionary;
  readonly locale: Locale;
  readonly config: DeskConfiguration;
  readonly cameraPreset: CameraPreset;
  readonly onChangeCamera: (preset: CameraPreset) => void;
  readonly exploded: boolean;
  readonly onToggleExploded: () => void;
  readonly wireframe: boolean;
  readonly onToggleWireframe: () => void;
}

const PRESET_ANGLES: Record<CameraPreset, { readonly yaw: number; readonly pitch: number }> = {
  iso: { yaw: 0.65, pitch: 0.42 },
  front: { yaw: 0.0, pitch: 0.18 },
  top: { yaw: 0.02, pitch: 1.32 },
};

export function WorkstationCanvas({
  dict,
  locale,
  config,
  cameraPreset,
  onChangeCamera,
  exploded,
  onToggleExploded,
  wireframe,
  onToggleWireframe,
}: WorkstationCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState<boolean>(true);
  const targetAngleRef = useRef<{ yaw: number; pitch: number }>({
    yaw: PRESET_ANGLES.iso.yaw,
    pitch: PRESET_ANGLES.iso.pitch,
  });
  const currentAngleRef = useRef<{ yaw: number; pitch: number }>({
    yaw: PRESET_ANGLES.iso.yaw,
    pitch: PRESET_ANGLES.iso.pitch,
  });
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });
  const targetExplodeRef = useRef<number>(exploded ? 1 : 0);
  const currentExplodeRef = useRef<number>(exploded ? 1 : 0);

  useEffect(() => {
    targetAngleRef.current = { ...PRESET_ANGLES[cameraPreset] };
  }, [cameraPreset]);

  useEffect(() => {
    targetExplodeRef.current = exploded ? 1 : 0;
  }, [exploded]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglReady(false);
      return;
    }

    const scene = new THREE.Scene();
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 40);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Showroom three-point lighting
    const hemi = new THREE.HemisphereLight(0xfffdf8, 0xcac3b6, 1.4);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.35);
    keyLight.position.set(3.6, 5.8, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd8e6ff, 0.85);
    rimLight.position.set(-4.2, 3.2, -3.5);
    scene.add(rimLight);

    // Subtle concentric studio turntable ring + architectural floor
    const grid = new THREE.GridHelper(6.5, 22, 0xb5ada0, 0xded9cf);
    grid.position.y = 0;
    scene.add(grid);

    const floorGeo = new THREE.PlaneGeometry(9, 9);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.16 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Procedural Modular Sub-Assemblies for Exploded View Animation
    const rig = new THREE.Group();
    scene.add(rig);

    const slabGroup = new THREE.Group();
    const legsGroup = new THREE.Group();
    const trayGroup = new THREE.Group();
    const acousticGroup = new THREE.Group();
    const monitorGroup = new THREE.Group();
    rig.add(slabGroup, legsGroup, trayGroup, acousticGroup, monitorGroup);

    const finish = FINISH_MATERIALS[config.finish];
    const w = config.widthCm / 100;
    const d = config.depthCm / 100;
    const h = config.heightCm / 100;
    const topThick = 0.036;

    const topMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.hexTop),
      roughness: config.finish === "obsidian_steel" ? 0.52 : 0.4,
      metalness: 0.08,
      wireframe,
    });

    const frameMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.hexFrame),
      roughness: 0.32,
      metalness: 0.74,
      wireframe,
    });

    // Tabletop Slab
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, topThick, d), topMat);
    slab.position.y = h - topThick / 2;
    slab.castShadow = true;
    slab.receiveShadow = true;
    slabGroup.add(slab);

    // Steel T-Legs + Crossbar
    const legSpanX = w / 2 - 0.12;
    const legH = h - topThick;
    for (const side of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.065, legH, 0.065), frameMat);
      col.position.set(side * legSpanX, legH / 2, 0);
      col.castShadow = true;
      legsGroup.add(col);

      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.025, d * 0.82), frameMat);
      foot.position.set(side * legSpanX, 0.0125, 0);
      foot.castShadow = true;
      legsGroup.add(foot);
    }

    const crossbar = new THREE.Mesh(
      new THREE.BoxGeometry(legSpanX * 2, 0.045, 0.045),
      frameMat,
    );
    crossbar.position.set(0, h - topThick - 0.045, 0);
    crossbar.castShadow = true;
    legsGroup.add(crossbar);

    // Optional Cable Tray Pro
    if (config.cableTray) {
      const tray = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.055, 0.12), frameMat);
      tray.position.set(0, h - topThick - 0.09, -d / 2 + 0.14);
      tray.castShadow = true;
      trayGroup.add(tray);
    }

    // Optional Acoustic B1 Backboard
    if (config.acousticPanel) {
      const feltMat = new THREE.MeshStandardMaterial({
        color: 0x3b4440,
        roughness: 0.9,
        metalness: 0.0,
        wireframe,
      });
      const panel = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.44, 0.028), feltMat);
      panel.position.set(0, h + 0.21, -d / 2 + 0.02);
      panel.castShadow = true;
      acousticGroup.add(panel);
    }

    // Optional Dual-Monitor Gas Arm + Twin Displays
    if (config.monitorArm) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 16), frameMat);
      post.position.set(0, h + 0.17, -d / 2 + 0.11);
      post.castShadow = true;
      monitorGroup.add(post);

      const screenMat = new THREE.MeshStandardMaterial({
        color: 0x101318,
        roughness: 0.22,
        metalness: 0.45,
        wireframe,
      });
      const bezelMat = new THREE.MeshStandardMaterial({
        color: 0x262930,
        roughness: 0.38,
        metalness: 0.55,
        wireframe,
      });

      for (const offset of [-0.29, 0.29]) {
        const display = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.31, 0.018), bezelMat);
        display.position.set(offset, h + 0.31, -d / 2 + 0.19);
        display.rotation.y = offset < 0 ? 0.16 : -0.16;
        display.castShadow = true;
        monitorGroup.add(display);

        const screenFace = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.29, 0.004), screenMat);
        screenFace.position.set(0, 0, 0.01);
        display.add(screenFace);
      }
    }

    const focusY = h * 0.65;
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      currentAngleRef.current.yaw +=
        (targetAngleRef.current.yaw - currentAngleRef.current.yaw) * 0.1;
      currentAngleRef.current.pitch +=
        (targetAngleRef.current.pitch - currentAngleRef.current.pitch) * 0.1;

      currentExplodeRef.current +=
        (targetExplodeRef.current - currentExplodeRef.current) * 0.1;
      const ex = currentExplodeRef.current;

      slabGroup.position.y = ex * 0.24;
      monitorGroup.position.set(0, ex * 0.46, -ex * 0.14);
      acousticGroup.position.set(0, ex * 0.16, -ex * 0.34);
      trayGroup.position.y = -ex * 0.18;
      legsGroup.position.y = -ex * 0.12;

      const radius = 3.25;
      const yaw = currentAngleRef.current.yaw;
      const pitch = currentAngleRef.current.pitch;
      camera.position.set(
        radius * Math.sin(yaw) * Math.cos(pitch),
        focusY + radius * Math.sin(pitch),
        radius * Math.cos(yaw) * Math.cos(pitch),
      );
      camera.lookAt(0, focusY, 0);
      renderer.render(scene, camera);
    };
    animate();

    const ro = new ResizeObserver(() => {
      const nextW = Math.max(container.clientWidth, 320);
      const nextH = Math.max(container.clientHeight, 360);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.dispose();
    };
  }, [config, wireframe]);

  const finishMeta = FINISH_MATERIALS[config.finish];

  return (
    <div className="relative h-full w-full min-h-[420px] lg:min-h-[680px] overflow-hidden">
      {/* Giant Architectural Background Watermark behind the 3D scene */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-10 lg:top-14 flex flex-col items-center justify-center text-center z-0 opacity-[0.075]"
      >
        <div className="font-display font-black tracking-tighter text-[56px] sm:text-[92px] lg:text-[138px] leading-none text-[var(--fw-ink)]">
          FORMWERK
        </div>
        <div className="font-mono-tech text-xs sm:text-sm tracking-[0.4em] uppercase text-[var(--fw-ink)]">
          SYSTEMS // SPEC 04 · {config.widthCm}×{config.depthCm}×{config.heightCm} CM
        </div>
      </div>

      {/* Full-Bleed Three.js Canvas */}
      <div
        ref={mountRef}
        data-testid="three-viewport"
        onPointerDown={(e) => {
          dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.lastX;
          const dy = e.clientY - dragRef.current.lastY;
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;
          targetAngleRef.current.yaw -= dx * 0.008;
          targetAngleRef.current.pitch = Math.max(
            0.1,
            Math.min(1.4, targetAngleRef.current.pitch + dy * 0.006),
          );
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerLeave={() => {
          dragRef.current.active = false;
        }}
        className="relative z-10 h-full w-full min-h-[420px] lg:min-h-[680px] cursor-grab active:cursor-grabbing"
      >
        {!webglReady && (
          <div className="flex h-full min-h-[380px] flex-col items-center justify-center p-6 text-center">
            <svg width="300" height="180" viewBox="0 0 280 170" fill="none">
              <rect
                x="35"
                y="45"
                width="210"
                height="16"
                rx="3"
                fill={finishMeta.hexTop}
                stroke="#141312"
              />
              <rect x="52" y="61" width="12" height="82" fill={finishMeta.hexFrame} />
              <rect x="216" y="61" width="12" height="82" fill={finishMeta.hexFrame} />
              <rect x="42" y="140" width="32" height="6" fill={finishMeta.hexFrame} />
              <rect x="206" y="140" width="32" height="6" fill={finishMeta.hexFrame} />
            </svg>
            <p className="mt-2 font-mono-tech text-[11px] text-[var(--fw-muted)]">
              CAD SVG ELEVATION ({config.widthCm}×{config.depthCm}×{config.heightCm} cm)
            </p>
          </div>
        )}
      </div>

      {/* Floating Bottom Polestar Studio Control Dock */}
      <div className="pointer-events-auto absolute bottom-4 left-1/2 -translate-x-1/2 z-30 fw-pill-dock px-2.5 py-1.5 flex items-center gap-1.5 max-w-[95vw] overflow-x-auto">
        <div className="flex items-center gap-1 font-mono-tech text-[10px]">
          {(
            [
              ["iso", dict.controls.camIso],
              ["front", dict.controls.camFront],
              ["top", dict.controls.camTop],
            ] as const
          ).map(([preset, label]) => (
            <button
              key={preset}
              type="button"
              data-testid={`cam-${preset}`}
              onClick={() => onChangeCamera(preset)}
              className={`rounded-full px-3 py-1.5 font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                cameraPreset === preset
                  ? "bg-white text-[var(--fw-ink)] font-bold"
                  : "text-white/75 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <span className="h-4 w-px bg-white/20 shrink-0" />

        <button
          type="button"
          data-testid="toggle-exploded-btn"
          onClick={onToggleExploded}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono-tech text-[10px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
            exploded
              ? "bg-[var(--fw-copper)] text-white"
              : "text-white/80 hover:bg-white/10 hover:text-white"
          }`}
        >
          <Layers className="h-3 w-3" />
          <span>{locale === "de" ? "Explosion" : "Exploded"}</span>
        </button>

        <button
          type="button"
          data-testid="toggle-wireframe-btn"
          onClick={onToggleWireframe}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono-tech text-[10px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
            wireframe
              ? "bg-white text-[var(--fw-ink)]"
              : "text-white/80 hover:bg-white/10 hover:text-white"
          }`}
        >
          <Sparkles className="h-3 w-3" />
          <span>Wireframe</span>
        </button>

        <span className="hidden xl:inline-flex items-center gap-1 pl-2 pr-2 font-mono-tech text-[10px] text-white/60 whitespace-nowrap">
          <Move3d className="h-3.5 w-3.5 text-[var(--fw-copper)]" />
          <span>{dict.hero.dragHint}</span>
        </span>
      </div>
    </div>
  );
}
