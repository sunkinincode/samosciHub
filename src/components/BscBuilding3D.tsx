"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Box, Layers, RotateCcw } from "lucide-react";

interface BscBuilding3DProps {
  introDone: boolean;
}

interface BuildingAssembly {
  group: THREE.Group;
  explodedOffset: THREE.Vector3;
  delay: number;
}

const DEFAULT_ROT_Y = -0.62;
const DEFAULT_ROT_X = 0.28;
const MIN_PITCH = 0.14;
const MAX_PITCH = 0.85;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Generates surface grid lines on a box face so architectural facades look
 * like crisp CAD curtain-wall mullions rather than blank cubes.
 */
function createFacadeGridGeometry(
  width: number,
  height: number,
  cols: number,
  rows: number
): THREE.BufferGeometry {
  const vertices: number[] = [];
  const halfW = width / 2;
  const halfH = height / 2;

  for (let c = 1; c < cols; c++) {
    const x = -halfW + (c / cols) * width;
    vertices.push(x, -halfH, 0, x, halfH, 0);
  }
  for (let r = 1; r < rows; r++) {
    const y = -halfH + (r / rows) * height;
    vertices.push(-halfW, y, 0, halfW, y, 0);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  return geo;
}

/**
 * Generates an open architectural diagonal truss / V-brace polyline on a plane.
 */
function createTrussGeometry(
  points: Array<[number, number, number]>
): THREE.BufferGeometry {
  const vertices: number[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    vertices.push(...points[i], ...points[i + 1]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  return geo;
}

export function BscBuilding3D({ introDone }: BscBuilding3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Refs synced into the animation loop without re-creating the WebGL context
  const explodedRef = useRef(false);
  const wireframeRef = useRef(false);
  const introDoneRef = useRef(introDone);
  const targetResetRef = useRef(false);
  const replayAssemblyRef = useRef(false);

  const solidMeshesRef = useRef<THREE.Mesh[]>([]);
  const edgeLinesRef = useRef<THREE.LineSegments[]>([]);
  const edgeMatInkRef = useRef<THREE.LineBasicMaterial | null>(null);
  const edgeMatCadRef = useRef<THREE.LineBasicMaterial | null>(null);
  const rotStateRef = useRef({
    rotY: DEFAULT_ROT_Y,
    rotX: DEFAULT_ROT_X,
    velY: 0,
    velX: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    lastInteractAt: 0,
    pointerType: "mouse",
  });

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    introDoneRef.current = introDone;
  }, [introDone]);

  useEffect(() => {
    wireframeRef.current = wireframeMode;
    for (const mesh of solidMeshesRef.current) {
      mesh.visible = !wireframeMode;
    }
    const targetMat = wireframeMode
      ? edgeMatCadRef.current
      : edgeMatInkRef.current;
    if (targetMat) {
      for (const line of edgeLinesRef.current) {
        line.material = targetMat;
      }
    }
  }, [wireframeMode]);

  const handleResetView = useCallback(() => {
    setExploded(false);
    targetResetRef.current = true;
    replayAssemblyRef.current = true;
    rotStateRef.current.velY = 0;
    rotStateRef.current.velX = 0;
    rotStateRef.current.lastInteractAt = performance.now();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 2.35, 13.6);
    camera.lookAt(0, 1.35, 0);

    // Subtle directional lighting for dark ink shading variation across faces
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.72);
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
    keyLight.position.set(8, 14, 10);
    const fillLight = new THREE.DirectionalLight(0xffe600, 0.25);
    fillLight.position.set(-10, 4, -6);
    scene.add(ambientLight, keyLight, fillLight);

    // Shared Materials (disposed cleanly on unmount)
    const disposables: Array<{ dispose: () => void }> = [];
    const registerDisposable = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const solidInkMat = registerDisposable(
      new THREE.MeshStandardMaterial({
        color: 0x080b11,
        roughness: 0.85,
        metalness: 0.08,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      })
    );

    const solidSurfaceMat = registerDisposable(
      new THREE.MeshStandardMaterial({
        color: 0x0d131f,
        roughness: 0.75,
        metalness: 0.12,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      })
    );

    const edgeMatInk = registerDisposable(
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.88,
      })
    );
    const edgeMatCad = registerDisposable(
      new THREE.LineBasicMaterial({
        color: 0x080b11,
        transparent: true,
        opacity: 0.82,
      })
    );
    const accentLineMat = registerDisposable(
      new THREE.LineBasicMaterial({
        color: 0xffe600,
        transparent: true,
        opacity: 0.96,
      })
    );
    const subtleGridMat = registerDisposable(
      new THREE.LineBasicMaterial({
        color: 0x080b11,
        transparent: true,
        opacity: 0.16,
      })
    );
    const ringCadMat = registerDisposable(
      new THREE.LineBasicMaterial({
        color: 0x080b11,
        transparent: true,
        opacity: 0.3,
      })
    );

    edgeMatInkRef.current = edgeMatInk;
    edgeMatCadRef.current = edgeMatCad;

    const solidMeshes: THREE.Mesh[] = [];
    const edgeLines: THREE.LineSegments[] = [];

    const addArchPart = (
      parent: THREE.Group,
      geo: THREE.BufferGeometry,
      opts: {
        pos?: [number, number, number];
        rot?: [number, number, number];
        isAccent?: boolean;
        surfaceShade?: boolean;
        edgeThreshold?: number;
      } = {}
    ) => {
      registerDisposable(geo);
      const mesh = new THREE.Mesh(
        geo,
        opts.surfaceShade ? solidSurfaceMat : solidInkMat
      );
      if (opts.pos) mesh.position.set(...opts.pos);
      if (opts.rot) mesh.rotation.set(...opts.rot);
      mesh.visible = !wireframeRef.current;
      parent.add(mesh);
      solidMeshes.push(mesh);

      const edgesGeo = registerDisposable(
        new THREE.EdgesGeometry(geo, opts.edgeThreshold ?? 18)
      );
      const line = new THREE.LineSegments(
        edgesGeo,
        opts.isAccent
          ? accentLineMat
          : wireframeRef.current
            ? edgeMatCad
            : edgeMatInk
      );
      if (opts.pos) line.position.set(...opts.pos);
      if (opts.rot) line.rotation.set(...opts.rot);
      parent.add(line);
      if (!opts.isAccent) {
        edgeLines.push(line);
      }
      return mesh;
    };

    const addLineDetail = (
      parent: THREE.Group,
      geo: THREE.BufferGeometry,
      opts: {
        pos?: [number, number, number];
        rot?: [number, number, number];
        isAccent?: boolean;
      } = {}
    ) => {
      registerDisposable(geo);
      const line = new THREE.LineSegments(
        geo,
        opts.isAccent
          ? accentLineMat
          : wireframeRef.current
            ? edgeMatCad
            : edgeMatInk
      );
      if (opts.pos) line.position.set(...opts.pos);
      if (opts.rot) line.rotation.set(...opts.rot);
      parent.add(line);
      if (!opts.isAccent) {
        edgeLines.push(line);
      }
      return line;
    };

    // Root Pivot centered at building base
    const worldPivot = new THREE.Group();
    worldPivot.position.set(0, -0.25, 0);
    worldPivot.rotation.set(DEFAULT_ROT_X, DEFAULT_ROT_Y, 0);
    scene.add(worldPivot);

    // ------------------------------------------------------------------
    // 1. Plinth & Compass Base (Architectural Ground + Rings)
    // ------------------------------------------------------------------
    const plinthGroup = new THREE.Group();
    addArchPart(plinthGroup, new THREE.BoxGeometry(7.2, 0.22, 5.2), {
      pos: [0.1, 0.11, 0],
    });
    // Entrance wide stairs in front of pavilion
    for (let s = 0; s < 4; s++) {
      addArchPart(
        plinthGroup,
        new THREE.BoxGeometry(2.5 + s * 0.18, 0.09, 0.28),
        { pos: [-1.15, 0.045 + (3 - s) * 0.06, 2.25 + s * 0.24] }
      );
    }

    // Subtle CAD Ground Grid
    const gridHelper = new THREE.GridHelper(10.5, 16, 0x080b11, 0x080b11);
    if (Array.isArray(gridHelper.material)) {
      gridHelper.material.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.14;
        registerDisposable(m);
      });
    } else {
      gridHelper.material.transparent = true;
      gridHelper.material.opacity = 0.14;
      registerDisposable(gridHelper.material);
    }
    registerDisposable(gridHelper.geometry);
    plinthGroup.add(gridHelper);

    // Counter-rotating architectural compass rings around base
    const outerCompassGroup = new THREE.Group();
    const innerCompassGroup = new THREE.Group();
    const makeCircleGeo = (radius: number, segments: number, dashed: boolean) => {
      const pts: number[] = [];
      for (let i = 0; i < segments; i++) {
        if (dashed && i % 2 === 1) continue;
        const a1 = (i / segments) * Math.PI * 2;
        const a2 = ((i + 1) / segments) * Math.PI * 2;
        pts.push(
          Math.cos(a1) * radius,
          0.02,
          Math.sin(a1) * radius,
          Math.cos(a2) * radius,
          0.02,
          Math.sin(a2) * radius
        );
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      return registerDisposable(g);
    };
    outerCompassGroup.add(
      new THREE.LineSegments(makeCircleGeo(4.85, 72, true), ringCadMat)
    );
    // 4 Yellow #FFE600 cardinal ticks on outer ring
    const tickPts: number[] = [];
    for (let k = 0; k < 4; k++) {
      const ang = (k * Math.PI) / 2;
      tickPts.push(
        Math.cos(ang) * 4.55,
        0.03,
        Math.sin(ang) * 4.55,
        Math.cos(ang) * 5.08,
        0.03,
        Math.sin(ang) * 5.08
      );
    }
    const tickGeo = registerDisposable(new THREE.BufferGeometry());
    tickGeo.setAttribute("position", new THREE.Float32BufferAttribute(tickPts, 3));
    outerCompassGroup.add(new THREE.LineSegments(tickGeo, accentLineMat));
    innerCompassGroup.add(
      new THREE.LineSegments(makeCircleGeo(4.25, 64, false), subtleGridMat)
    );
    plinthGroup.add(outerCompassGroup, innerCompassGroup);

    // ------------------------------------------------------------------
    // 2. Front Glass Auditorium Pavilion (Iconic V/X-brace + Canopy)
    // ------------------------------------------------------------------
    const frontWingGroup = new THREE.Group();
    // Main pavilion body
    addArchPart(frontWingGroup, new THREE.BoxGeometry(2.85, 2.35, 2.25), {
      pos: [-1.45, 1.4, 0.95],
      surfaceShade: true,
    });
    // Angled rising roofline parapet
    addArchPart(frontWingGroup, new THREE.BoxGeometry(2.92, 0.22, 2.32), {
      pos: [-1.45, 2.68, 0.92],
      rot: [0, 0, 0.1],
      isAccent: true,
    });
    // Side glass facade grid
    addLineDetail(
      frontWingGroup,
      createFacadeGridGeometry(2.2, 2.2, 8, 7),
      { pos: [-2.885, 1.4, 0.95], rot: [0, Math.PI / 2, 0] }
    );
    // Front curtain wall mullion grid
    addLineDetail(
      frontWingGroup,
      createFacadeGridGeometry(2.78, 2.25, 10, 7),
      { pos: [-1.45, 1.4, 2.085] }
    );
    // Iconic #FFE600 M/V-shaped diagonal structural steel truss on front face
    addLineDetail(
      frontWingGroup,
      createTrussGeometry([
        [-2.8, 0.3, 2.1],
        [-2.25, 2.52, 2.1],
        [-1.45, 0.35, 2.1],
        [-0.65, 2.52, 2.1],
        [-0.08, 0.3, 2.1],
      ]),
      { isAccent: true }
    );
    // Secondary crisp side diagonal brace
    addLineDetail(
      frontWingGroup,
      createTrussGeometry([
        [-2.9, 0.32, 2.02],
        [-2.9, 2.52, 0.95],
        [-2.9, 0.32, -0.1],
      ]),
      { isAccent: true }
    );
    // Projecting Entrance Canopy / Portico + Columns
    addArchPart(frontWingGroup, new THREE.BoxGeometry(2.55, 0.16, 0.9), {
      pos: [-0.85, 1.02, 2.38],
      isAccent: true,
    });
    addArchPart(frontWingGroup, new THREE.BoxGeometry(0.14, 0.85, 0.14), {
      pos: [-1.98, 0.6, 2.68],
    });
    addArchPart(frontWingGroup, new THREE.BoxGeometry(0.14, 0.85, 0.14), {
      pos: [0.28, 0.6, 2.68],
    });

    // ------------------------------------------------------------------
    // 3. Signature Twin Towers with Open Crown Frames
    // ------------------------------------------------------------------
    const twinTowersGroup = new THREE.Group();
    const towerPositions: Array<[number, number]> = [
      [-0.78, -0.75],
      [0.32, -0.75],
    ];
    towerPositions.forEach(([tx, tz]) => {
      // Tall shaft
      addArchPart(twinTowersGroup, new THREE.BoxGeometry(0.74, 4.15, 0.74), {
        pos: [tx, 2.28, tz],
      });
      // Vertical texture lines on shaft
      addLineDetail(
        twinTowersGroup,
        createFacadeGridGeometry(0.68, 3.9, 4, 14),
        { pos: [tx, 2.28, tz + 0.376] }
      );
      // Open architectural crown frame (4 corner posts + top ring beam in #FFE600)
      const crownBaseY = 4.35;
      const postOffsets: Array<[number, number]> = [
        [-0.29, -0.29],
        [0.29, -0.29],
        [-0.29, 0.29],
        [0.29, 0.29],
      ];
      postOffsets.forEach(([ox, oz]) => {
        addArchPart(twinTowersGroup, new THREE.BoxGeometry(0.12, 0.75, 0.12), {
          pos: [tx + ox, crownBaseY + 0.375, tz + oz],
        });
      });
      // Crown roof frame beams
      addArchPart(twinTowersGroup, new THREE.BoxGeometry(0.76, 0.12, 0.76), {
        pos: [tx, crownBaseY + 0.78, tz],
        isAccent: true,
      });
    });

    // ------------------------------------------------------------------
    // 4. Main Multi-Story Academic Block (Stepped Louvers & Floor Bands)
    // ------------------------------------------------------------------
    const mainSlabGroup = new THREE.Group();
    // Rear spine block
    addArchPart(mainSlabGroup, new THREE.BoxGeometry(3.25, 3.85, 1.65), {
      pos: [1.35, 2.12, -0.75],
      surfaceShade: true,
    });
    // Stepped mid-height horizontal wing on front-right
    addArchPart(mainSlabGroup, new THREE.BoxGeometry(2.65, 2.65, 1.35), {
      pos: [1.4, 1.52, 0.42],
    });
    // Horizontal architectural sun-shading fins across front face
    for (let f = 0; f < 6; f++) {
      addArchPart(mainSlabGroup, new THREE.BoxGeometry(2.74, 0.08, 0.16), {
        pos: [1.4, 0.72 + f * 0.38, 1.12],
      });
    }
    // Window mullion lines across upper and mid main slab
    addLineDetail(
      mainSlabGroup,
      createFacadeGridGeometry(3.15, 3.5, 14, 12),
      { pos: [1.35, 2.2, 0.085] }
    );
    addLineDetail(
      mainSlabGroup,
      createFacadeGridGeometry(3.15, 3.5, 14, 12),
      { pos: [1.35, 2.2, -1.585] }
    );

    // ------------------------------------------------------------------
    // 5. Right Curved Cylindrical Wing
    // ------------------------------------------------------------------
    const curvedWingGroup = new THREE.Group();
    addArchPart(
      curvedWingGroup,
      new THREE.CylinderGeometry(1.02, 1.02, 3.55, 20, 1),
      { pos: [2.75, 1.98, -0.55], edgeThreshold: 22 }
    );
    // Horizontal floor rings on curved wing
    for (let r = 0; r < 6; r++) {
      addArchPart(
        curvedWingGroup,
        new THREE.CylinderGeometry(1.06, 1.06, 0.07, 20, 1),
        {
          pos: [2.75, 0.62 + r * 0.54, -0.55],
          isAccent: r === 5,
          edgeThreshold: 24,
        }
      );
    }

    worldPivot.add(
      plinthGroup,
      frontWingGroup,
      twinTowersGroup,
      mainSlabGroup,
      curvedWingGroup
    );

    solidMeshesRef.current = solidMeshes;
    edgeLinesRef.current = edgeLines;

    // ------------------------------------------------------------------
    // 6. Ambient Motion: Horizontal Scan Plane & Orbiting Science Nodes
    // ------------------------------------------------------------------
    const scanGroup = new THREE.Group();
    const scanPlaneGeo = registerDisposable(new THREE.PlaneGeometry(7.6, 5.6));
    const scanPlaneMat = registerDisposable(
      new THREE.MeshBasicMaterial({
        color: 0xffe600,
        transparent: true,
        opacity: 0.1,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const scanPlane = new THREE.Mesh(scanPlaneGeo, scanPlaneMat);
    scanPlane.rotation.x = Math.PI / 2;

    const scanBorderGeo = registerDisposable(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(7.6, 0.02, 5.6))
    );
    const scanBorderMat = registerDisposable(
      new THREE.LineBasicMaterial({
        color: 0xffe600,
        transparent: true,
        opacity: 0.65,
      })
    );
    const scanBorder = new THREE.LineSegments(scanBorderGeo, scanBorderMat);
    scanGroup.add(scanPlane, scanBorder);
    scanGroup.position.y = 1.6;
    if (prefersReducedMotion) {
      scanGroup.visible = false;
    }
    worldPivot.add(scanGroup);

    // Floating science particles orbiting upper silhouette
    const particleCount = 72;
    const particlePos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const radius = 3.2 + Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      particlePos[i * 3] = Math.cos(theta) * radius;
      particlePos[i * 3 + 1] = 0.6 + Math.random() * 4.4;
      particlePos[i * 3 + 2] = Math.sin(theta) * radius;
    }
    const particleGeo = registerDisposable(new THREE.BufferGeometry());
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePos, 3)
    );
    const particleMat = registerDisposable(
      new THREE.PointsMaterial({
        color: 0xffe600,
        size: 0.085,
        transparent: true,
        opacity: 0.78,
      })
    );
    const particles = new THREE.Points(particleGeo, particleMat);
    if (prefersReducedMotion) {
      particles.visible = false;
    }
    worldPivot.add(particles);

    // Sub-assembly list for staggered intro & Exploded View interpolation
    const assemblies: BuildingAssembly[] = [
      {
        group: plinthGroup,
        explodedOffset: new THREE.Vector3(0, -0.35, 0),
        delay: 0,
      },
      {
        group: frontWingGroup,
        explodedOffset: new THREE.Vector3(-0.85, 0.25, 1.15),
        delay: 0.1,
      },
      {
        group: mainSlabGroup,
        explodedOffset: new THREE.Vector3(0.65, 0.35, -0.75),
        delay: 0.2,
      },
      {
        group: twinTowersGroup,
        explodedOffset: new THREE.Vector3(-0.2, 1.25, -0.35),
        delay: 0.3,
      },
      {
        group: curvedWingGroup,
        explodedOffset: new THREE.Vector3(1.25, 0.45, -0.15),
        delay: 0.38,
      },
    ];

    // Initial assembly pose (start disassembled if animating)
    if (!prefersReducedMotion) {
      assemblies.forEach((a) => {
        a.group.position.set(0, -2.0, 0);
        a.group.scale.setScalar(0.75);
      });
    }

    // ------------------------------------------------------------------
    // ResizeObserver & Visibility/Intersection Loop Pausing
    // ------------------------------------------------------------------
    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    handleResize();

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let isVisibleInViewport = true;
    let isTabVisible = !document.hidden;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisibleInViewport = entry ? entry.isIntersecting : true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    // ------------------------------------------------------------------
    // Animation Loop
    // ------------------------------------------------------------------
    let rafId = 0;
    let assemblyStartMs: number | null = prefersReducedMotion ? 0 : null;
    let prevTimeMs = performance.now();

    const animate = (nowMs: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisibleInViewport || !isTabVisible) {
        prevTimeMs = nowMs;
        return;
      }

      const dt = Math.min(0.05, (nowMs - prevTimeMs) / 1000);
      prevTimeMs = nowMs;

      if (replayAssemblyRef.current && !prefersReducedMotion) {
        replayAssemblyRef.current = false;
        assemblyStartMs = nowMs;
        assemblies.forEach((a) => {
          a.group.position.set(0, -2.0, 0);
          a.group.scale.setScalar(0.75);
        });
      }

      if (assemblyStartMs === null && introDoneRef.current) {
        assemblyStartMs = nowMs;
      }

      // 1. Assembly Intro + Exploded View Target Interpolation
      const elapsedSec =
        assemblyStartMs === null ? 0 : Math.max(0, (nowMs - assemblyStartMs) / 1000);

      for (const a of assemblies) {
        const progress = prefersReducedMotion
          ? 1
          : assemblyStartMs === null
            ? 0
            : Math.max(0, Math.min(1, (elapsedSec - a.delay) / 0.95));
        const eased = easeOutCubic(progress);

        const baseY = (1 - eased) * -2.0;
        const baseScale = 0.75 + eased * 0.25;
        a.group.scale.setScalar(baseScale);

        const targetX = explodedRef.current ? a.explodedOffset.x : 0;
        const targetY = baseY + (explodedRef.current ? a.explodedOffset.y : 0);
        const targetZ = explodedRef.current ? a.explodedOffset.z : 0;

        const lerpFactor = prefersReducedMotion ? 1 : Math.min(1, dt * 8);
        a.group.position.x += (targetX - a.group.position.x) * lerpFactor;
        a.group.position.y += (targetY - a.group.position.y) * lerpFactor;
        a.group.position.z += (targetZ - a.group.position.z) * lerpFactor;
      }

      // 2. Orbit, Drag Inertia & Auto-Orbit
      const rot = rotStateRef.current;
      if (targetResetRef.current) {
        const diffY = Math.atan2(
          Math.sin(DEFAULT_ROT_Y - rot.rotY),
          Math.cos(DEFAULT_ROT_Y - rot.rotY)
        );
        const diffX = DEFAULT_ROT_X - rot.rotX;
        rot.rotY += diffY * Math.min(1, dt * 6.5);
        rot.rotX += diffX * Math.min(1, dt * 6.5);
        if (Math.abs(diffY) < 0.005 && Math.abs(diffX) < 0.005) {
          rot.rotY = DEFAULT_ROT_Y;
          rot.rotX = DEFAULT_ROT_X;
          targetResetRef.current = false;
        }
      } else if (!rot.dragging) {
        rot.rotY += rot.velY;
        rot.rotX += rot.velX;
        rot.velY *= 0.92;
        rot.velX *= 0.92;
        rot.rotX = Math.max(MIN_PITCH, Math.min(MAX_PITCH, rot.rotX));

        // Resume gentle architectural orbit after 2.2s idle
        if (
          !prefersReducedMotion &&
          nowMs - rot.lastInteractAt > 2200 &&
          Math.abs(rot.velY) < 0.001
        ) {
          rot.rotY += dt * 0.18;
        }
      }

      worldPivot.rotation.y = rot.rotY;
      worldPivot.rotation.x = rot.rotX;

      // 3. Ambient Rings, Scan Beam & Floating Particles
      if (!prefersReducedMotion) {
        outerCompassGroup.rotation.y += dt * 0.12;
        innerCompassGroup.rotation.y -= dt * 0.16;
        particles.rotation.y += dt * 0.06;

        const scanWave = (Math.sin(nowMs * 0.0014) + 1) * 0.5; // 0..1
        scanGroup.position.y = 0.25 + scanWave * 4.55;
        scanPlaneMat.opacity = 0.06 + Math.sin(scanWave * Math.PI) * 0.07;
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  // Pointer Drag Handlers (360° yaw + pitch on mouse; pan-y scroll preserved on mobile)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    targetResetRef.current = false;
    setHasInteracted(true);
    const rot = rotStateRef.current;
    rot.dragging = true;
    rot.lastX = e.clientX;
    rot.lastY = e.clientY;
    rot.velY = 0;
    rot.velX = 0;
    rot.pointerType = e.pointerType;
    rot.lastInteractAt = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rot = rotStateRef.current;
    if (!rot.dragging) return;
    const dx = e.clientX - rot.lastX;
    const dy = e.clientY - rot.lastY;
    rot.lastX = e.clientX;
    rot.lastY = e.clientY;

    const yawDelta = dx * 0.0085;
    rot.rotY += yawDelta;
    rot.velY = yawDelta * 0.65;

    if (rot.pointerType === "mouse") {
      const pitchDelta = dy * 0.0055;
      rot.rotX = Math.max(MIN_PITCH, Math.min(MAX_PITCH, rot.rotX + pitchDelta));
      rot.velX = pitchDelta * 0.5;
    }
    rot.lastInteractAt = performance.now();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const rot = rotStateRef.current;
    if (!rot.dragging) return;
    rot.dragging = false;
    rot.lastInteractAt = performance.now();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  if (webglFailed) {
    return (
      <div className="w-full flex justify-center lg:justify-end">
        <img
          src="/assets/bsc-blueprint.png"
          alt="ภาพเส้นสายสถาปัตยกรรมอาคารศูนย์วิทยาศาสตร์ คณะวิทยาศาสตร์ ม.อ."
          className="w-full max-w-xl h-auto max-h-[34vh] sm:max-h-[44vh] lg:max-h-[54vh] object-contain mix-blend-multiply opacity-90 select-none"
        />
      </div>
    );
  }

  return (
    <div className="relative w-full h-[350px] sm:h-[430px] lg:h-[520px] flex flex-col">
      {/* Top-Left 3D Interaction Tag */}
      <div className="pointer-events-none absolute top-1 left-1 z-10 inline-flex items-center gap-2 border border-[var(--border-light)] bg-[var(--bg-card)]/90 px-2.5 py-1 backdrop-blur-sm">
        <span className="h-2 w-2 bg-[var(--accent)] border border-[var(--ink-primary)]" />
        <span className="font-mono text-[11px] font-semibold tracking-wide text-[var(--ink-primary)]">
          {hasInteracted ? "3D BSc · หมุนได้ 360°" : "3D MODEL · ลากเพื่อหมุน 360°"}
        </span>
      </div>

      {/* Interactive WebGL Viewport */}
      <div
        ref={containerRef}
        role="img"
        aria-label="โมเดล 3 มิติ อาคารศูนย์วิทยาศาสตร์ คณะวิทยาศาสตร์ ม.อ. หมุนดูรอบทิศทางได้"
        style={{ touchAction: "pan-y" }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleResetView}
        className="w-full flex-1 cursor-grab active:cursor-grabbing select-none"
      />

      {/* Compact Architectural HUD Control Bar */}
      <div className="relative z-10 pt-2 flex flex-wrap items-center justify-center lg:justify-end gap-1.5">
        <button
          type="button"
          aria-pressed={exploded}
          onClick={() => setExploded((prev) => !prev)}
          className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1.5 font-display text-xs font-medium active:scale-[0.97] transition-[transform,background-color,color,border-color] duration-150 ${
            exploded
              ? "border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--ink-primary)] font-semibold"
              : "border-[var(--border-light)] bg-[var(--bg-card)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>แยกชิ้นส่วน</span>
        </button>

        <button
          type="button"
          aria-pressed={wireframeMode}
          onClick={() => setWireframeMode((prev) => !prev)}
          className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1.5 font-display text-xs font-medium active:scale-[0.97] transition-[transform,background-color,color,border-color] duration-150 ${
            wireframeMode
              ? "border-[var(--ink-primary)] bg-[var(--bg-ink)] text-[var(--accent)] font-semibold"
              : "border-[var(--border-light)] bg-[var(--bg-card)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
          }`}
        >
          <Box className="h-3.5 w-3.5" />
          <span>โครงเส้น CAD</span>
        </button>

        <button
          type="button"
          onClick={handleResetView}
          className="inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--border-light)] bg-[var(--bg-card)] px-3 py-1.5 font-display text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)] active:scale-[0.97] transition-[transform,border-color,color] duration-150"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>รีเซ็ตมุมมอง</span>
        </button>
      </div>
    </div>
  );
}
