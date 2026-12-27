import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Certificate } from "@/data/portfolio";

interface CertificationsCarousel3DProps {
  certificates: Certificate[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onSelectCertificate: (cert: Certificate, index: number) => void;
  isModalOpen: boolean;
  isSlideActive: boolean;
  onWebGLUnavailable: () => void;
  registerControls: (controls: { stepBy: (delta: number) => void }) => void;
}

interface PanelItem {
  index: number;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  border: THREE.LineSegments<THREE.EdgesGeometry, THREE.LineBasicMaterial>;
  hitMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  group: THREE.Group;
  aspect: number;
  width: number;
  height: number;
  angle: number;
  loaded: boolean;
  opacity: number;
  focusProgress: number;
  dimAmount: number;
}

const DEFAULT_ASPECT = 1.35;
const BASE_PANEL_HEIGHT = 2.65;
const PANEL_GAP = 0.24;
const TWO_PI = Math.PI * 2;
const MAX_TEXTURE_SIZE = 2048;

// Desktop edge-strip cursor steering (left 15%, middle 70%, right 15%)
const LEFT_EDGE_RATIO = 0.15;
const RIGHT_EDGE_RATIO = 0.85;
const STEER_SPEED_RAD = 0.38; // Steady readable pace (~1.4s per certificate)

// Hover / tap focus timing & sizing
const HOVER_REST_DELAY_SEC = 0.3;
const FOCUS_SCALE_TARGET = 1.35;
const FOCUS_IN_DURATION_SEC = 0.32;
const FOCUS_OUT_DURATION_SEC = 0.22;

function shortestSignedAngle(from: number, to: number): number {
  return ((((to - from) % TWO_PI) + Math.PI * 3) % TWO_PI) - Math.PI;
}

function easeInOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

function computePanelDimensions(aspect: number): { width: number; height: number } {
  const safeAspect = Math.max(0.45, Math.min(2.4, aspect));
  // Balance visual presence across portrait and wide certificates while keeping exact aspect ratio.
  const height = BASE_PANEL_HEIGHT * Math.pow(DEFAULT_ASPECT / safeAspect, 0.34);
  const width = height * safeAspect;
  return { width, height };
}

function solveRingLayout(aspects: number[]): {
  radius: number;
  sizes: Array<{ width: number; height: number }>;
  angles: number[];
} {
  const sizes = aspects.map((a) => computePanelDimensions(a));
  let low = 3.2;
  let high = 24.0;

  for (let iter = 0; iter < 24; iter++) {
    const mid = (low + high) * 0.5;
    let totalArc = 0;
    for (const s of sizes) {
      totalArc += 2 * Math.atan((s.width * 0.5) / mid) + PANEL_GAP / mid;
    }
    if (totalArc > TWO_PI) {
      low = mid;
    } else {
      high = mid;
    }
  }

  const radius = (low + high) * 0.5;
  const angles: number[] = new Array(sizes.length).fill(0);
  let cursor = 0;

  for (let i = 0; i < sizes.length; i++) {
    const current = sizes[i];
    if (!current) continue;
    if (i === 0) {
      angles[0] = 0;
      continue;
    }
    const prev = sizes[i - 1];
    if (!prev) continue;
    const prevHalf = Math.atan((prev.width * 0.5) / radius);
    const currHalf = Math.atan((current.width * 0.5) / radius);
    cursor += prevHalf + PANEL_GAP / radius + currHalf;
    angles[i] = cursor;
  }

  return { radius, sizes, angles };
}

function createTextureFromImage(img: HTMLImageElement, maxAnisotropy: number): THREE.Texture {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const maxDim = Math.max(w, h);

  let texture: THREE.Texture;
  if (maxDim > MAX_TEXTURE_SIZE && typeof document !== "undefined") {
    const scale = MAX_TEXTURE_SIZE / maxDim;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      texture = new THREE.CanvasTexture(canvas);
    } else {
      texture = new THREE.Texture(img);
    }
  } else {
    texture = new THREE.Texture(img);
  }

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  texture.needsUpdate = true;
  return texture;
}

export default function CertificationsCarousel3D({
  certificates,
  activeIndex,
  onActiveIndexChange,
  onSelectCertificate,
  isModalOpen,
  isSlideActive,
  onWebGLUnavailable,
  registerControls,
}: CertificationsCarousel3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  const [isHoveringPanel, setIsHoveringPanel] = useState(false);
  const [isDraggingUI, setIsDraggingUI] = useState(false);
  const [isFinePointer, setIsFinePointer] = useState(false);

  const onActiveIndexChangeRef = useRef(onActiveIndexChange);
  const onSelectCertificateRef = useRef(onSelectCertificate);
  const onWebGLUnavailableRef = useRef(onWebGLUnavailable);
  const isModalOpenRef = useRef(isModalOpen);
  const isSlideActiveRef = useRef(isSlideActive);
  const activeIndexRef = useRef(activeIndex);

  onActiveIndexChangeRef.current = onActiveIndexChange;
  onSelectCertificateRef.current = onSelectCertificate;
  onWebGLUnavailableRef.current = onWebGLUnavailable;
  isModalOpenRef.current = isModalOpen;
  isSlideActiveRef.current = isSlideActive;
  activeIndexRef.current = activeIndex;

  const stepByRef = useRef<(delta: number) => void>(() => {});
  const resumeLoopRef = useRef<() => void>(() => {});
  const resetModalResumeRef = useRef<() => void>(() => {});
  const loadImagesRef = useRef<() => void>(() => {});
  const finePointerRef = useRef(false);
  // Certifications section is always black — keep the dark 3D palette in both color modes
  const isLightRef = useRef(false);

  useEffect(() => {
    registerControls({
      stepBy: (delta: number) => stepByRef.current(delta),
    });
  }, [registerControls]);

  useEffect(() => {
    if (!isModalOpen && isSlideActive) {
      resetModalResumeRef.current();
      loadImagesRef.current();
      resumeLoopRef.current();
    }
  }, [isModalOpen, isSlideActive]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => {
      finePointerRef.current = mq.matches;
      setIsFinePointer(mq.matches);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const updateCursorPosition = useCallback((x: number, y: number) => {
    const el = cursorRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || certificates.length === 0) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      onWebGLUnavailableRef.current();
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      onWebGLUnavailableRef.current();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "pan-y";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    const ringGroup = new THREE.Group();
    scene.add(ringGroup);

    const initialAspects = certificates.map(() => DEFAULT_ASPECT);
    let layout = solveRingLayout(initialAspects);
    let ringRadius = layout.radius;

    const hitMaterial = new THREE.MeshBasicMaterial({
      visible: false,
      side: THREE.FrontSide,
    });

    const panels: PanelItem[] = certificates.map((_, index) => {
      const size = layout.sizes[index] ?? { width: 3.5, height: BASE_PANEL_HEIGHT };
      const angle = layout.angles[index] ?? 0;
      const planeGeo = new THREE.PlaneGeometry(size.width, size.height);
      const material = new THREE.MeshBasicMaterial({
        color: 0x101c3d,
        transparent: true,
        opacity: 0.55,
        side: THREE.FrontSide,
      });
      const mesh = new THREE.Mesh(planeGeo, material);
      mesh.userData["certIndex"] = index;

      const edgesGeo = new THREE.EdgesGeometry(planeGeo);
      const borderMat = new THREE.LineBasicMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.2,
      });
      const border = new THREE.LineSegments(edgesGeo, borderMat);
      border.position.z = 0.004;

      // Invisible hit proxy locked to original ring position so hover detection never flickers.
      const hitMesh = new THREE.Mesh(planeGeo, hitMaterial);
      hitMesh.userData["certIndex"] = index;
      hitMesh.position.set(ringRadius * Math.sin(angle), 0, -ringRadius * Math.cos(angle));
      hitMesh.rotation.y = -angle;
      ringGroup.add(hitMesh);

      const group = new THREE.Group();
      group.add(mesh);
      group.add(border);
      group.position.set(ringRadius * Math.sin(angle), 0, -ringRadius * Math.cos(angle));
      group.rotation.y = -angle;
      ringGroup.add(group);

      return {
        index,
        mesh,
        border,
        hitMesh,
        group,
        aspect: DEFAULT_ASPECT,
        width: size.width,
        height: size.height,
        angle,
        loaded: false,
        opacity: 0.55,
        focusProgress: 0,
        dimAmount: 0,
      };
    });

    let baseFov = 42;
    let baseCamZ = ringRadius * 0.58;
    let ringCenterY = 0.2;
    let viewportWidth = 1440;
    let viewportHeight = 900;
    let viewportAspect = 1.6;

    const updateCameraProjection = () => {
      const rect = container.getBoundingClientRect();
      viewportWidth = Math.max(1, rect.width);
      viewportHeight = Math.max(1, rect.height);
      viewportAspect = viewportWidth / viewportHeight;

      renderer.setSize(viewportWidth, viewportHeight, false);
      camera.aspect = viewportAspect;

      const desktopTanHalfV = Math.tan((42 * Math.PI) / 360);
      if (viewportAspect < 1.0) {
        const targetTanHalfV = Math.max(desktopTanHalfV, 0.305 / Math.max(viewportAspect, 0.35));
        baseFov = Math.min(76, (2 * Math.atan(targetTanHalfV) * 180) / Math.PI);
      } else {
        baseFov = 42;
      }

      baseCamZ = ringRadius * 0.58;
      ringCenterY = viewportWidth < 768 ? 0.45 : 0.16;
      ringGroup.position.y = ringCenterY;
      camera.position.set(0, 0, baseCamZ);
      camera.fov = baseFov;
      camera.lookAt(0, ringCenterY * 0.72, -ringRadius * 0.35);
      camera.updateMatrixWorld();
      camera.updateProjectionMatrix();
    };

    const applyPanelLayout = () => {
      const aspects = panels.map((p) => p.aspect);
      const prevActiveAngle = panels[activeIndexRef.current]?.angle ?? 0;
      layout = solveRingLayout(aspects);
      ringRadius = layout.radius;

      for (let i = 0; i < panels.length; i++) {
        const panel = panels[i];
        const size = layout.sizes[i];
        const angle = layout.angles[i];
        if (!panel || !size || angle === undefined) continue;

        if (
          Math.abs(panel.width - size.width) > 0.002 ||
          Math.abs(panel.height - size.height) > 0.002
        ) {
          const newPlaneGeo = new THREE.PlaneGeometry(size.width, size.height);
          const newEdgesGeo = new THREE.EdgesGeometry(newPlaneGeo);
          panel.mesh.geometry.dispose();
          panel.border.geometry.dispose();
          panel.mesh.geometry = newPlaneGeo;
          panel.border.geometry = newEdgesGeo;
          panel.hitMesh.geometry = newPlaneGeo;
          panel.width = size.width;
          panel.height = size.height;
        }

        panel.angle = angle;
        panel.hitMesh.position.set(ringRadius * Math.sin(angle), 0, -ringRadius * Math.cos(angle));
        panel.hitMesh.rotation.y = -angle;

        if (panel.focusProgress <= 0.001) {
          panel.group.position.set(ringRadius * Math.sin(angle), 0, -ringRadius * Math.cos(angle));
          panel.group.rotation.y = -angle;
        }
      }

      const nextActiveAngle = panels[activeIndexRef.current]?.angle ?? 0;
      if (!isDragging && Math.abs(velocity) < 0.05 && snapTargetAngle !== null) {
        const diff = nextActiveAngle - prevActiveAngle;
        snapTargetAngle += diff;
        currentAngle += diff;
        ringGroup.rotation.y = currentAngle;
      }
      updateCameraProjection();
    };

    // Physics & interaction state
    let currentAngle = panels[activeIndexRef.current]?.angle ?? 0;
    let snapTargetAngle: number | null = null;
    let velocity = 0;
    let steerTargetSpeed = 0;
    let steerVelocity = 0;
    let reportedIndex = activeIndexRef.current;

    // Cursor state (desktop only)
    let lastMouseClientX: number | null = null;
    let lastMouseClientY: number | null = null;
    let isPointerInsideCanvas = false;
    let isPointerOnOverlayUI = false;
    let allowCursorControl = true;

    // Focus choreography state (desktop hover after 0.3s OR mobile tap)
    let hoverRestCandidate: number | null = null;
    let hoverRestTime = 0;
    let activeFocusedIndex: number | null = null;
    let tappedFocusedIndex: number | null = null;

    let isDragging = false;
    let pointerDown = false;
    let activePointerId: number | null = null;
    let pointerAxisLock: "none" | "horizontal" | "vertical" = "none";
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastMoveTime = 0;
    let totalDragDist = 0;
    let lastWheelTime = 0;

    let isInView = false;
    let isRenderVisible = true;
    let hasStartedImageLoad = false;
    let disposed = false;
    let rafId: number | null = null;
    let lastFrameTime = performance.now();

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const scratchCamPos = new THREE.Vector3();
    const scratchTargetPos = new THREE.Vector3();
    const scratchWorldPos = new THREE.Vector3();
    const scratchCamForward = new THREE.Vector3();
    const scratchCamRight = new THREE.Vector3();
    const scratchCamUp = new THREE.Vector3();
    const scratchUpAxis = new THREE.Vector3(0, 1, 0);
    const scratchProjected = new THREE.Vector3();
    const scratchRingQuat = new THREE.Quaternion();
    const scratchRingInvQuat = new THREE.Quaternion();
    const scratchPanelBaseQuat = new THREE.Quaternion();
    const scratchPanelFocusQuat = new THREE.Quaternion();
    const scratchFocusTargetPos = new THREE.Vector3();
    const scratchFocusTargetQuat = new THREE.Quaternion();
    const scratchEuler = new THREE.Euler();
    const scratchWorldToLocal = new THREE.Vector3();

    const loadedTextures: THREE.Texture[] = [];
    const activeImages: HTMLImageElement[] = [];

    const findNearestIndex = (angle: number): number => {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < panels.length; i++) {
        const panel = panels[i];
        if (!panel) continue;
        const d = Math.abs(shortestSignedAngle(angle, panel.angle));
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      return bestIdx;
    };

    const raycastOriginalHitMeshes = (clientX: number, clientY: number): number | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const visibleHits = panels.filter((p) => p.hitMesh.visible).map((p) => p.hitMesh);
      const hits = raycaster.intersectObjects(visibleHits, false);
      const hit = hits[0];
      if (!hit) return null;
      const idx = hit.object.userData["certIndex"];
      return typeof idx === "number" ? idx : null;
    };

    const raycastFocusedVisualMesh = (
      clientX: number,
      clientY: number,
      focusIdx: number,
    ): boolean => {
      const panel = panels[focusIdx];
      if (!panel || !panel.mesh.visible) return false;
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      return raycaster.intersectObject(panel.mesh, false).length > 0;
    };

    const computeFocusTargetLocalPose = (
      panel: PanelItem,
      targetPosOut: THREE.Vector3,
      targetQuatOut: THREE.Quaternion,
    ) => {
      // Ensure ringGroup world matrix reflects current rotation & position
      ringGroup.updateMatrixWorld();
      camera.updateMatrixWorld();

      scratchCamPos.copy(camera.position);
      scratchTargetPos.set(0, ringCenterY * 0.72, -ringRadius * 0.35);
      scratchCamForward.subVectors(scratchTargetPos, scratchCamPos).normalize();
      scratchCamRight.crossVectors(scratchCamForward, scratchUpAxis).normalize();
      scratchCamUp.crossVectors(scratchCamRight, scratchCamForward).normalize();

      const relAngle = shortestSignedAngle(currentAngle, panel.angle);
      scratchWorldPos.set(
        ringRadius * Math.sin(relAngle),
        ringCenterY,
        -ringRadius * Math.cos(relAngle),
      );

      // Depth of the original panel center along camera forward axis
      const dOrig = scratchWorldPos.clone().sub(scratchCamPos).dot(scratchCamForward);
      const halfTanV = Math.tan(((baseFov * Math.PI) / 180) * 0.5);

      const isMobile = viewportWidth < 768;
      const leftPadPx = viewportWidth >= 900 ? 176 : isMobile ? 16 : 36;
      const rightPadPx = isMobile ? 14 : 36;
      const topPadPx = isMobile ? 104 : 108;
      const bottomPadPx = isMobile ? 216 : 156;

      const safeFracW = Math.max(0.25, (viewportWidth - leftPadPx - rightPadPx) / viewportWidth);
      const safeFracH = Math.max(0.25, (viewportHeight - topPadPx - bottomPadPx) / viewportHeight);

      const dMinW = panel.width / (2 * halfTanV * viewportAspect * safeFracW);
      const dMinH = panel.height / (2 * halfTanV * safeFracH);
      const minSafeD = Math.max(dMinW, dMinH);

      const targetD = Math.max(dOrig / FOCUS_SCALE_TARGET, minSafeD);
      const viewHAtTarget = 2 * targetD * halfTanV;
      const viewWAtTarget = viewHAtTarget * viewportAspect;

      const ndcHalfW = panel.width / viewWAtTarget;
      const ndcHalfH = panel.height / viewHAtTarget;

      // Project original center into NDC to keep focused certificate near where the user hovered
      scratchProjected.copy(scratchWorldPos).project(camera);

      const minNdcX = -1 + (2 * leftPadPx) / viewportWidth + ndcHalfW;
      const maxNdcX = 1 - (2 * rightPadPx) / viewportWidth - ndcHalfW;
      const minNdcY = -1 + (2 * bottomPadPx) / viewportHeight + ndcHalfH;
      const maxNdcY = 1 - (2 * topPadPx) / viewportHeight - ndcHalfH;

      const safeNdcX =
        minNdcX > maxNdcX
          ? (minNdcX + maxNdcX) * 0.5
          : Math.max(minNdcX, Math.min(maxNdcX, scratchProjected.x));
      const safeNdcY =
        minNdcY > maxNdcY
          ? (minNdcY + maxNdcY) * 0.5
          : Math.max(minNdcY, Math.min(maxNdcY, scratchProjected.y));

      scratchWorldToLocal
        .copy(scratchCamPos)
        .addScaledVector(scratchCamForward, targetD)
        .addScaledVector(scratchCamRight, safeNdcX * viewWAtTarget * 0.5)
        .addScaledVector(scratchCamUp, safeNdcY * viewHAtTarget * 0.5);

      ringGroup.worldToLocal(scratchWorldToLocal);
      targetPosOut.copy(scratchWorldToLocal);

      // Rotate smoothly toward camera orientation in ringGroup local space
      scratchRingQuat.copy(ringGroup.quaternion);
      scratchRingInvQuat.copy(scratchRingQuat).invert();
      targetQuatOut.copy(scratchRingInvQuat).multiply(camera.quaternion);
    };

    const loadQueueImages = () => {
      if (hasStartedImageLoad || disposed) return;
      hasStartedImageLoad = true;

      const order = certificates
        .map((_, idx) => ({
          idx,
          dist: Math.abs(shortestSignedAngle(currentAngle, panels[idx]?.angle ?? 0)),
        }))
        .sort((a, b) => a.dist - b.dist)
        .map((item) => item.idx);

      let cursor = 0;
      let inFlight = 0;
      const maxConcurrent = 3;

      const pump = () => {
        if (disposed) return;
        while (inFlight < maxConcurrent && cursor < order.length) {
          const idx = order[cursor++];
          if (idx === undefined) continue;
          const cert = certificates[idx];
          const panel = panels[idx];
          if (!cert || !panel) continue;

          inFlight++;
          const img = new Image();
          activeImages.push(img);
          img.decoding = "async";
          img.onload = () => {
            inFlight--;
            if (disposed) return;
            const naturalW = img.naturalWidth || 1600;
            const naturalH = img.naturalHeight || 1100;
            panel.aspect = naturalW / naturalH;
            const texture = createTextureFromImage(img, renderer.capabilities.getMaxAnisotropy());
            loadedTextures.push(texture);

            panel.mesh.material.map = texture;
            panel.mesh.material.color.setHex(0xffffff);
            panel.mesh.material.needsUpdate = true;
            panel.loaded = true;

            applyPanelLayout();
            scheduleFrame();
            pump();
          };
          img.onerror = () => {
            inFlight--;
            if (!disposed) {
              panel.loaded = true;
              pump();
            }
          };
          img.src = cert.image;
        }
      };

      pump();
    };

    loadImagesRef.current = loadQueueImages;

    const shouldAnimate = (): boolean => {
      if (disposed || !isInView || !isRenderVisible) return false;
      if (isModalOpenRef.current) return false;
      return true;
    };

    const tick = (now: number) => {
      rafId = null;
      if (!shouldAnimate()) return;

      const rawDt = (now - lastFrameTime) / 1000;
      lastFrameTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      // 1. Evaluate desktop cursor steering zones (left 15%, middle 70%, right 15%)
      let inLeftStrip = false;
      let inRightStrip = false;
      let inMiddleZone = false;

      if (
        finePointerRef.current &&
        allowCursorControl &&
        isPointerInsideCanvas &&
        !isPointerOnOverlayUI &&
        !isDragging &&
        lastMouseClientX !== null &&
        lastMouseClientY !== null
      ) {
        const rect = container.getBoundingClientRect();
        if (
          rect.width > 0 &&
          lastMouseClientX >= rect.left &&
          lastMouseClientX <= rect.right &&
          lastMouseClientY >= rect.top &&
          lastMouseClientY <= rect.bottom
        ) {
          const u = (lastMouseClientX - rect.left) / rect.width;
          if (u <= LEFT_EDGE_RATIO) {
            inLeftStrip = true;
            steerTargetSpeed = -STEER_SPEED_RAD;
          } else if (u >= RIGHT_EDGE_RATIO) {
            inRightStrip = true;
            steerTargetSpeed = STEER_SPEED_RAD;
          } else {
            inMiddleZone = true;
            steerTargetSpeed = 0;
          }
        } else {
          steerTargetSpeed = 0;
        }
      } else {
        steerTargetSpeed = 0;
      }

      // 2. Smooth rotation & stopping
      if (isDragging) {
        // Drag updates currentAngle directly in pointermove
        steerVelocity = 0;
      } else if (inLeftStrip || inRightStrip) {
        snapTargetAngle = null;
        velocity = 0;
        steerVelocity += (steerTargetSpeed - steerVelocity) * (1 - Math.exp(-8.5 * dt));
        currentAngle += steerVelocity * dt;
      } else {
        // Quick smooth stop in middle 70% (never snaps away from under cursor)
        steerVelocity += (0 - steerVelocity) * (1 - Math.exp(-16 * dt));
        if (Math.abs(steerVelocity) < 0.002) steerVelocity = 0;
        currentAngle += steerVelocity * dt;

        if (snapTargetAngle !== null) {
          // Arrow-key step smoothly centers target certificate
          const diff = snapTargetAngle - currentAngle;
          if (Math.abs(diff) < 0.0005) {
            currentAngle = snapTargetAngle;
          } else {
            currentAngle += diff * (1 - Math.exp(-9.5 * dt));
          }
        } else if (Math.abs(velocity) > 0.01) {
          // Horizontal scroll / touch swipe momentum eases smoothly to a stop
          currentAngle += velocity * dt;
          velocity *= Math.exp(-6.2 * dt);
          if (Math.abs(velocity) < 0.01) velocity = 0;
        } else {
          velocity = 0;
        }
      }

      ringGroup.rotation.y = currentAngle;
      ringGroup.updateMatrixWorld();

      const ringSpeed = Math.abs(steerVelocity) + Math.abs(velocity);
      const wheelQuiet = now - lastWheelTime > 90;

      // 3. Hover / tap focus target selection
      let targetFocusIdx: number | null = null;
      let visualHitForCursor: number | null = null;

      if (finePointerRef.current) {
        if (
          inMiddleZone &&
          allowCursorControl &&
          isPointerInsideCanvas &&
          !isPointerOnOverlayUI &&
          !isDragging &&
          lastMouseClientX !== null &&
          lastMouseClientY !== null
        ) {
          // Hover detection based strictly on original stationary hitMesh positions!
          const hitOriginal = raycastOriginalHitMeshes(lastMouseClientX, lastMouseClientY);
          const hitFocusedVisual =
            activeFocusedIndex !== null &&
            panels[activeFocusedIndex] &&
            panels[activeFocusedIndex]!.focusProgress > 0.05 &&
            hitOriginal === null
              ? raycastFocusedVisualMesh(lastMouseClientX, lastMouseClientY, activeFocusedIndex)
              : false;

          const effectiveHover =
            hitOriginal !== null ? hitOriginal : hitFocusedVisual ? activeFocusedIndex : null;

          visualHitForCursor = effectiveHover;

          if (effectiveHover !== hoverRestCandidate) {
            hoverRestCandidate = effectiveHover;
            hoverRestTime = 0;
          }

          if (hoverRestCandidate !== null) {
            // Count rest time once steering has mostly eased off; small movements on the same cert do not reset it.
            if (ringSpeed < 0.18 && wheelQuiet) {
              hoverRestTime += dt;
            }
            // If this panel is already focused, keep it steady; small hand movements do not reset it.
            if (
              activeFocusedIndex === hoverRestCandidate ||
              hoverRestTime >= HOVER_REST_DELAY_SEC
            ) {
              targetFocusIdx = hoverRestCandidate;
            }
          }
        } else {
          hoverRestCandidate = null;
          hoverRestTime = 0;
          targetFocusIdx = null;
        }
      } else {
        // Mobile: tap brings forward, swipe/tap background retracts
        if (isDragging || Math.abs(velocity) > 0.08 || snapTargetAngle !== null) {
          tappedFocusedIndex = null;
        }
        targetFocusIdx = tappedFocusedIndex;
      }

      if (
        finePointerRef.current &&
        inMiddleZone &&
        visualHitForCursor !== null &&
        !isDragging &&
        !isModalOpenRef.current
      ) {
        setIsHoveringPanel(true);
      } else {
        setIsHoveringPanel(false);
      }

      // 4. Strictly one certificate forward at a time (previous retracts first, then new advances)
      let anyOtherRetracting = false;
      for (let i = 0; i < panels.length; i++) {
        const panel = panels[i];
        if (!panel) continue;
        if (i !== targetFocusIdx && panel.focusProgress > 0.001) {
          panel.focusProgress = Math.max(0, panel.focusProgress - dt / FOCUS_OUT_DURATION_SEC);
          if (panel.focusProgress > 0.06) {
            anyOtherRetracting = true;
          }
        }
      }

      if (targetFocusIdx !== null && !anyOtherRetracting) {
        activeFocusedIndex = targetFocusIdx;
        const targetPanel = panels[targetFocusIdx];
        if (targetPanel) {
          targetPanel.focusProgress = Math.min(
            1,
            targetPanel.focusProgress + dt / FOCUS_IN_DURATION_SEC,
          );
        }
      } else if (targetFocusIdx === null && !anyOtherRetracting) {
        activeFocusedIndex = null;
      }

      // 5. Determine bottom-left active certificate index (focused cert takes precedence)
      const centeredIdx = findNearestIndex(currentAngle);
      const displayIdx =
        targetFocusIdx !== null
          ? targetFocusIdx
          : activeFocusedIndex !== null && (panels[activeFocusedIndex]?.focusProgress ?? 0) > 0.1
            ? activeFocusedIndex
            : centeredIdx;

      if (displayIdx !== reportedIndex) {
        reportedIndex = displayIdx;
        onActiveIndexChangeRef.current(displayIdx);
      }

      // 6. Apply 3D transforms, visibility, dimming, and render order to all panels
      const activeFocusEase =
        activeFocusedIndex !== null
          ? easeInOutCubic(panels[activeFocusedIndex]?.focusProgress ?? 0)
          : 0;

      for (let i = 0; i < panels.length; i++) {
        const panel = panels[i];
        if (!panel) continue;

        const targetOpacity = panel.loaded ? 1.0 : 0.52;
        panel.opacity += (targetOpacity - panel.opacity) * (1 - Math.exp(-8 * dt));

        const relAngle = Math.abs(shortestSignedAngle(currentAngle, panel.angle));
        const rearVisibility = relAngle > 1.78 ? Math.max(0, 1 - (relAngle - 1.78) / 0.42) : 1;

        panel.hitMesh.visible = rearVisibility > 0.08;
        panel.mesh.visible = rearVisibility > 0.01;
        panel.border.visible = panel.mesh.visible;

        const ease = easeInOutCubic(panel.focusProgress);
        if (ease > 0.001) {
          computeFocusTargetLocalPose(panel, scratchFocusTargetPos, scratchFocusTargetQuat);
          scratchWorldPos.set(
            ringRadius * Math.sin(panel.angle),
            0,
            -ringRadius * Math.cos(panel.angle),
          );
          panel.group.position.lerpVectors(scratchWorldPos, scratchFocusTargetPos, ease);

          scratchEuler.set(0, -panel.angle, 0);
          scratchPanelBaseQuat.setFromEuler(scratchEuler);
          panel.group.quaternion.copy(scratchPanelBaseQuat).slerp(scratchFocusTargetQuat, ease);

          panel.mesh.renderOrder = 10;
          panel.border.renderOrder = 11;
        } else {
          panel.group.position.set(
            ringRadius * Math.sin(panel.angle),
            0,
            -ringRadius * Math.cos(panel.angle),
          );
          panel.group.rotation.set(0, -panel.angle, 0);
          panel.mesh.renderOrder = 1;
          panel.border.renderOrder = 2;
        }

        const isFocusedPanel = i === activeFocusedIndex && ease > 0.01;
        const targetDim =
          activeFocusedIndex !== null && i !== activeFocusedIndex ? activeFocusEase : 0;
        panel.dimAmount += (targetDim - panel.dimAmount) * (1 - Math.exp(-10 * dt));

        panel.mesh.material.opacity = panel.opacity * rearVisibility;

        if (panel.loaded) {
          const baseShade = 0.86 + 0.14 * Math.max(0, 1 - relAngle / 1.35);
          const dimmedShade = baseShade * (1 - panel.dimAmount * 0.42);
          const shade = Math.min(1, isFocusedPanel ? Math.max(dimmedShade, 0.98) : dimmedShade);
          panel.mesh.material.color.setRGB(shade, shade, shade);
        } else {
          panel.mesh.material.color.setHex(isLightRef.current ? 0xdde3f0 : 0x101c3d);
        }

        const isCenter = i === centeredIdx;
        const borderOpacity =
          (isFocusedPanel ? 0.78 : isCenter ? 0.36 * (1 - panel.dimAmount * 0.5) : 0.16) *
          rearVisibility;
        panel.border.material.opacity = borderOpacity;
        panel.border.material.color.setHex(
          isFocusedPanel
            ? isLightRef.current
              ? 0x1e293b
              : 0xe2e8f0
            : isCenter
              ? isLightRef.current
                ? 0x64748b
                : 0x94a3b8
              : isLightRef.current
                ? 0x94a3b8
                : 0x475569,
        );
      }

      renderer.render(scene, camera);

      if (shouldAnimate()) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const scheduleFrame = () => {
      if (rafId === null && shouldAnimate()) {
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    resumeLoopRef.current = scheduleFrame;
    resetModalResumeRef.current = () => {
      allowCursorControl = false;
      steerTargetSpeed = 0;
      steerVelocity = 0;
      velocity = 0;
      hoverRestCandidate = null;
      hoverRestTime = 0;
    };

    const stepBy = (delta: number) => {
      if (isModalOpenRef.current) return;
      allowCursorControl = false;
      hoverRestCandidate = null;
      hoverRestTime = 0;
      tappedFocusedIndex = null;
      velocity = 0;
      steerTargetSpeed = 0;
      steerVelocity = 0;

      const baseIndex =
        snapTargetAngle !== null
          ? findNearestIndex(snapTargetAngle)
          : findNearestIndex(currentAngle);
      const nextIndex = (baseIndex + delta + panels.length) % panels.length;
      const nextPanel = panels[nextIndex];
      if (!nextPanel) return;

      const fromAngle = snapTargetAngle ?? currentAngle;
      snapTargetAngle = fromAngle + shortestSignedAngle(fromAngle, nextPanel.angle);
      onActiveIndexChangeRef.current(nextIndex);
      reportedIndex = nextIndex;
      scheduleFrame();
    };
    stepByRef.current = stepBy;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (isModalOpenRef.current) return;

      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest("[data-cert-ui], [data-workflow-stepper]")) return;

      pointerDown = true;
      activePointerId = e.pointerId;
      pointerAxisLock = "none";
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastMoveTime = performance.now();
      totalDragDist = 0;
      velocity = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        updateCursorPosition(e.clientX, e.clientY);
        lastMouseClientX = e.clientX;
        lastMouseClientY = e.clientY;
        allowCursorControl = true;

        const targetEl = e.target as HTMLElement | null;
        isPointerOnOverlayUI = Boolean(
          targetEl?.closest("[data-cert-ui], [data-workflow-stepper]"),
        );

        const rect = container.getBoundingClientRect();
        const insideBounds =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
        isPointerInsideCanvas =
          insideBounds &&
          (e.target === renderer.domElement || container.contains(targetEl)) &&
          !isPointerOnOverlayUI;

        scheduleFrame();
      }

      if (!pointerDown || activePointerId !== e.pointerId) return;

      const dxTotal = e.clientX - startX;
      const dyTotal = e.clientY - startY;
      totalDragDist = Math.hypot(dxTotal, dyTotal);

      if (pointerAxisLock === "none" && totalDragDist > 6) {
        if (Math.abs(dyTotal) > Math.abs(dxTotal) * 1.1 && e.pointerType !== "mouse") {
          // Allow native vertical touch scroll without trapping
          pointerAxisLock = "vertical";
          pointerDown = false;
          isDragging = false;
          setIsDraggingUI(false);
          return;
        }
        pointerAxisLock = "horizontal";
        isDragging = true;
        snapTargetAngle = null;
        tappedFocusedIndex = null;
        hoverRestCandidate = null;
        hoverRestTime = 0;
        setIsDraggingUI(true);
        scheduleFrame();
      }

      if (pointerAxisLock !== "horizontal") return;

      const now = performance.now();
      const elapsed = Math.max(0.004, (now - lastMoveTime) / 1000);
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      lastMoveTime = now;

      const rect = container.getBoundingClientRect();
      const sensitivity = (Math.PI * 1.15) / Math.max(320, rect.width);
      const deltaAngle = -dx * sensitivity;

      currentAngle += deltaAngle;
      const instantVel = deltaAngle / elapsed;
      velocity = velocity * 0.55 + instantVel * 0.45;
      scheduleFrame();
    };

    const onPointerUpOrCancel = (e: PointerEvent) => {
      if (!pointerDown || activePointerId !== e.pointerId) return;
      const tapThreshold = e.pointerType === "touch" ? 12 : 7;
      const wasClickOrTap = pointerAxisLock === "none" && totalDragDist < tapThreshold;
      pointerDown = false;
      activePointerId = null;

      if (isDragging) {
        isDragging = false;
        setIsDraggingUI(false);
        velocity = Math.max(-6.5, Math.min(6.5, velocity));
      } else if (wasClickOrTap && e.type === "pointerup" && !isModalOpenRef.current) {
        const hitOriginal = raycastOriginalHitMeshes(e.clientX, e.clientY);
        const hitFocused =
          activeFocusedIndex !== null &&
          raycastFocusedVisualMesh(e.clientX, e.clientY, activeFocusedIndex)
            ? activeFocusedIndex
            : null;
        const hitIdx = hitFocused !== null ? hitFocused : hitOriginal;

        if (e.pointerType === "mouse") {
          if (hitIdx !== null) {
            const cert = certificates[hitIdx];
            if (cert) {
              onActiveIndexChangeRef.current(hitIdx);
              reportedIndex = hitIdx;
              onSelectCertificateRef.current(cert, hitIdx);
            }
          }
        } else {
          // Phone touch: first tap brings forward; second tap on the focused certificate opens full view
          if (hitIdx === null) {
            tappedFocusedIndex = null;
          } else if (tappedFocusedIndex === hitIdx) {
            const cert = certificates[hitIdx];
            if (cert) {
              onSelectCertificateRef.current(cert, hitIdx);
            }
          } else {
            tappedFocusedIndex = hitIdx;
            snapTargetAngle = null;
            velocity = 0;
            onActiveIndexChangeRef.current(hitIdx);
            reportedIndex = hitIdx;
          }
        }
      }
      scheduleFrame();
    };

    const onPointerLeave = () => {
      isPointerInsideCanvas = false;
      isPointerOnOverlayUI = false;
      steerTargetSpeed = 0;
      hoverRestCandidate = null;
      hoverRestTime = 0;
      if (!pointerDown) {
        setIsHoveringPanel(false);
      }
      scheduleFrame();
    };

    const onWheel = (e: WheelEvent) => {
      if (isModalOpenRef.current || !isInView) return;
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      const isHorizontalScroll = absX > absY * 1.15 && absX > 1;
      const isShiftScroll = e.shiftKey && absY > 1;

      if (!isHorizontalScroll && !isShiftScroll) {
        // Normal vertical page scroll must always pass through untouched
        return;
      }

      e.preventDefault();
      const unitScale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 320 : 1;
      const rawDx = (isHorizontalScroll ? e.deltaX : e.deltaY) * unitScale;
      const deltaAngle = Math.max(-0.32, Math.min(0.32, rawDx * 0.0022));

      lastWheelTime = performance.now();
      snapTargetAngle = null;
      hoverRestCandidate = null;
      hoverRestTime = 0;
      tappedFocusedIndex = null;
      steerTargetSpeed = 0;
      steerVelocity = 0;

      currentAngle += deltaAngle;
      velocity = Math.max(-4.5, Math.min(4.5, velocity * 0.45 + deltaAngle * 14));
      scheduleFrame();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      onWebGLUnavailableRef.current();
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUpOrCancel);
    window.addEventListener("pointercancel", onPointerUpOrCancel);
    container.addEventListener("pointerleave", onPointerLeave);
    domEl.addEventListener("wheel", onWheel, { passive: false });
    domEl.addEventListener("webglcontextlost", onContextLost);

    const resizeObserver = new ResizeObserver(() => {
      updateCameraProjection();
      scheduleFrame();
    });
    resizeObserver.observe(container);

    const renderObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInView = Boolean(entry?.isIntersecting);
        if (isInView) {
          scheduleFrame();
        } else {
          isPointerInsideCanvas = false;
          steerTargetSpeed = 0;
          steerVelocity = 0;
          hoverRestCandidate = null;
          hoverRestTime = 0;
          if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        }
      },
      { threshold: 0.01, rootMargin: "40px 0px" },
    );
    renderObserver.observe(container);

    const lazyLoadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadQueueImages();
          lazyLoadObserver.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "420px 0px" },
    );
    lazyLoadObserver.observe(container);

    const onVisibilityChange = () => {
      isRenderVisible = document.visibilityState === "visible";
      if (isRenderVisible) {
        scheduleFrame();
      } else {
        isPointerInsideCanvas = false;
        steerTargetSpeed = 0;
        steerVelocity = 0;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Keyboard navigation when Certifications section is primarily in view
    const onKeyDown = (e: KeyboardEvent) => {
      if (isModalOpenRef.current || !isInView) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const rect = container.getBoundingClientRect();
      const viewportH = window.innerHeight || 800;
      const visibleH = Math.min(rect.bottom, viewportH) - Math.max(rect.top, 0);
      const mostlyInView =
        visibleH > viewportH * 0.35 || container.contains(document.activeElement);
      if (!mostlyInView) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === "Enter") {
        // Ignore Enter on another interactive element outside the carousel stage
        const isOutsideInteractive =
          target &&
          target !== document.body &&
          target !== container &&
          !container.contains(target) &&
          (target.closest("a") || target.closest("button"));
        if (isOutsideInteractive) return;
        // Let native buttons inside the overlay handle their own click without double-triggering
        if (target && target.closest("button")) return;

        e.preventDefault();
        const openIdx = reportedIndex;
        const cert = certificates[openIdx];
        if (cert) {
          onSelectCertificateRef.current(cert, openIdx);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);

    updateCameraProjection();
    scheduleFrame();

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderObserver.disconnect();
      lazyLoadObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("keydown", onKeyDown);
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUpOrCancel);
      window.removeEventListener("pointercancel", onPointerUpOrCancel);
      container.removeEventListener("pointerleave", onPointerLeave);
      domEl.removeEventListener("wheel", onWheel);
      domEl.removeEventListener("webglcontextlost", onContextLost);

      for (const img of activeImages) {
        img.onload = null;
        img.onerror = null;
      }
      for (const tex of loadedTextures) {
        tex.dispose();
      }
      hitMaterial.dispose();
      for (const panel of panels) {
        panel.mesh.geometry.dispose();
        panel.mesh.material.dispose();
        panel.border.geometry.dispose();
        panel.border.material.dispose();
      }
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [certificates, updateCursorPosition]);

  const showOpenCursor = isFinePointer && isHoveringPanel && !isDraggingUI && !isModalOpen;

  return (
    <>
      <div
        ref={containerRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Certifications 3D curved gallery. Move cursor to left or right edges to rotate, rest cursor on a certificate to enlarge it, or use Left and Right arrow keys."
        className={`relative h-full w-full select-none outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 ${
          showOpenCursor ? "cursor-none" : isDraggingUI ? "cursor-grabbing" : "cursor-default"
        }`}
        style={{ touchAction: "pan-y" }}
      />

      {isFinePointer ? (
        <div
          ref={cursorRef}
          aria-hidden="true"
          className={`pointer-events-none fixed top-0 left-0 z-[1000] grid size-14 place-items-center rounded-full border border-white/25 bg-[#08122b]/90 text-[10px] font-semibold tracking-[0.16em] text-white uppercase shadow-lg backdrop-blur-md transition-[opacity,transform] duration-150 ease-out ${
            showOpenCursor ? "opacity-100" : "opacity-0"
          }`}
          style={{ willChange: "transform" }}
        >
          Open
        </div>
      ) : null}
    </>
  );
}
