import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Rotate3d,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CYLINDER_CAROUSEL_CARDS,
  type CylinderCardData,
  computeCylinderArcLayout,
  findFrontCardIndex,
  getCardAngleRad,
  getTargetRotationForCard,
  stepCylinderRotation,
} from '../utils/cylinderCarousel';
import type { ThemeMode } from '../utils/portfolioLogic';
import { ParallaxHorizon, ParallaxLayer } from './ParallaxLayer';
import { Reveal } from './Reveal';
import GlowHorizonFM from './ui/glow-horizon';
import { MetallicButton } from './ui/metallic-button';

interface CylinderCarouselSectionProps {
  theme: ThemeMode;
}

const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const candidate = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lineCount += 1;
      if (lineCount >= maxLines) {
        ctx.fillText(`${line.trim()}…`, x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = candidate;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createCurvedCardTexture(
  card: CylinderCardData,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 576;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep metallic obsidian base gradient
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#070b18');
    bgGrad.addColorStop(0.55, '#0b1224');
    bgGrad.addColorStop(1, '#050814');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle radial top accent aura
    const aura = ctx.createRadialGradient(w * 0.5, 90, 12, w * 0.5, 90, 340);
    aura.addColorStop(0, `${card.accentHex}38`);
    aura.addColorStop(0.55, `${card.accentHex}10`);
    aura.addColorStop(1, 'transparent');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    // Precision grid texture
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.065)';
    ctx.lineWidth = 1;
    const step = 48;
    for (let gx = step; gx < w; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = step; gy < h; gy += step) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    // Inner metallic border frame
    drawRoundedRectPath(ctx, 20, 20, w - 40, h - 40, 28);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.24)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing top accent beam
    const barGrad = ctx.createLinearGradient(48, 0, w - 48, 0);
    barGrad.addColorStop(0, 'transparent');
    barGrad.addColorStop(0.5, card.accentHex);
    barGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = barGrad;
    ctx.fillRect(48, 20, w - 96, 4);

    // Top metadata row: Index & Metric
    ctx.font = '600 24px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = card.accentHex;
    ctx.fillText(card.indexLabel, 54, 86);

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.74)';
    ctx.font = '500 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(card.metric, w - 54, 86);
    ctx.textAlign = 'left';

    // Kicker label
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(186, 230, 253, 0.92)';
    ctx.fillText(card.kicker.toUpperCase(), 54, 152);

    // Primary Card Headline
    ctx.font = '700 42px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#f8fafc';
    const afterTitleY = wrapCanvasText(ctx, card.title, 54, 214, w - 108, 52, 3);

    // Divider rule
    const ruleY = Math.max(335, afterTitleY + 18);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(54, ruleY, w - 108, 1.5);

    // Concise summary paragraph
    ctx.font = '400 25px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.86)';
    wrapCanvasText(ctx, card.summary, 54, ruleY + 56, w - 108, 37, 5);

    // Bottom metallic footer band
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    drawRoundedRectPath(ctx, 48, h - 144, w - 96, 78, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = '500 18px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = 'rgba(203, 213, 225, 0.88)';
    ctx.fillText(card.stack, 70, h - 106);

    ctx.font = '600 19px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = card.accentHex;
    ctx.fillText(`${card.ctaLabel} ->`, 70, h - 79);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      8,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.65)');
    grad.addColorStop(0.6, 'rgba(2, 6, 23, 0.25)');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function CylinderCarouselSection({ theme }: CylinderCarouselSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [autoSpin, setAutoSpin] = useState(true);
  const [webglReady, setWebglReady] = useState(true);

  const activeIndexRef = useRef(0);
  const autoSpinRef = useRef(autoSpin);
  const themeRef = useRef<ThemeMode>(theme);
  const focusCardFnRef = useRef<((index: number) => void) | null>(null);
  const requestRenderFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
    requestRenderFnRef.current?.();
  }, [autoSpin]);

  useEffect(() => {
    themeRef.current = theme;
    requestRenderFnRef.current?.();
  }, [theme]);

  const handleSelectCard = useCallback((idx: number) => {
    const safeIdx =
      ((idx % CYLINDER_CAROUSEL_CARDS.length) + CYLINDER_CAROUSEL_CARDS.length) %
      CYLINDER_CAROUSEL_CARDS.length;
    setAutoSpin(false);
    autoSpinRef.current = false;
    activeIndexRef.current = safeIdx;
    setActiveIndex(safeIdx);
    focusCardFnRef.current?.(safeIdx);
  }, []);

  const handleStepCard = useCallback((delta: number) => {
    const nextIdx =
      (((activeIndexRef.current + delta) % CYLINDER_CAROUSEL_CARDS.length) +
        CYLINDER_CAROUSEL_CARDS.length) %
      CYLINDER_CAROUSEL_CARDS.length;
    setAutoSpin(false);
    autoSpinRef.current = false;
    activeIndexRef.current = nextIdx;
    setActiveIndex(nextIdx);
    focusCardFnRef.current?.(nextIdx);
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    const section = sectionRef.current;
    if (!mount || !section) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setAutoSpin(false);
      autoSpinRef.current = false;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const initWidth = Math.max(300, mount.clientWidth || window.innerWidth);
    const initHeight = Math.max(360, mount.clientHeight || 480);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
    );
    renderer.setSize(initWidth, initHeight);
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.dataset.testid = 'cylinder-carousel-canvas';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, initWidth / initHeight, 0.1, 80);
    const updateCameraDistance = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      const dist = aspect < 1.05 ? 12.2 : aspect < 1.45 ? 10.4 : 9.4;
      camera.position.set(0, 0.35, dist);
      camera.lookAt(0, -0.05, 0);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    };
    updateCameraDistance(initWidth, initHeight);

    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e1b4b, 1.1);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.25);
    keyLight.position.set(6, 9, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa558fb, 1.75);
    rimLight.position.set(-8, 4, -6);
    scene.add(rimLight);

    // Master tilted cylinder carrier so carousel bends cleanly around a tilted diagonal axis
    const tiltedRig = new THREE.Group();
    tiltedRig.position.set(0, 0.12, 0);
    tiltedRig.rotation.set(0.24, 0, -0.17);
    scene.add(tiltedRig);

    const carouselGroup = new THREE.Group();
    tiltedRig.add(carouselGroup);

    const count = CYLINDER_CAROUSEL_CARDS.length;
    const layout = computeCylinderArcLayout(3.25, count, 2.55, 0.78);
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Part 1: Brushed dark metallic inner core drum
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.78,
      roughness: 0.36,
    });
    const coreGeo = new THREE.CylinderGeometry(
      layout.radius * 0.68,
      layout.radius * 0.68,
      layout.cardHeight * 1.18,
      36,
      1,
      false
    );
    const coreDrum = new THREE.Mesh(coreGeo, coreMat);
    carouselGroup.add(coreDrum);

    // Part 2: Top and bottom brushed platinum torus guide rings
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.16,
    });
    const guideRingGeo = new THREE.TorusGeometry(layout.radius * 0.96, 0.055, 16, 72);
    const topRing = new THREE.Mesh(guideRingGeo, chromeMat);
    topRing.rotation.x = Math.PI / 2;
    topRing.position.y = layout.cardHeight * 0.54;
    carouselGroup.add(topRing);

    const bottomRing = new THREE.Mesh(guideRingGeo, chromeMat);
    bottomRing.rotation.x = Math.PI / 2;
    bottomRing.position.y = -layout.cardHeight * 0.54;
    carouselGroup.add(bottomRing);

    // Part 3: Violet glowing orbital accent rails
    const accentRailMat = new THREE.MeshStandardMaterial({
      color: 0xa558fb,
      emissive: 0x4922e5,
      emissiveIntensity: 0.7,
      metalness: 0.6,
      roughness: 0.42,
    });
    const innerRailGeo = new THREE.TorusGeometry(layout.radius * 0.87, 0.022, 12, 64);
    const topInnerRail = new THREE.Mesh(innerRailGeo, accentRailMat);
    topInnerRail.rotation.x = Math.PI / 2;
    topInnerRail.position.y = layout.cardHeight * 0.61;
    carouselGroup.add(topInnerRail);

    const bottomInnerRail = new THREE.Mesh(innerRailGeo, accentRailMat);
    bottomInnerRail.rotation.x = Math.PI / 2;
    bottomInnerRail.position.y = -layout.cardHeight * 0.61;
    carouselGroup.add(bottomInnerRail);

    // Part 4: Top & bottom machined spindle collars
    const collarGeo = new THREE.CylinderGeometry(
      layout.radius * 0.28,
      layout.radius * 0.46,
      0.24,
      28
    );
    const topCollar = new THREE.Mesh(collarGeo, chromeMat);
    topCollar.position.y = layout.cardHeight * 0.66;
    carouselGroup.add(topCollar);

    const bottomCollar = new THREE.Mesh(collarGeo, chromeMat);
    bottomCollar.rotation.x = Math.PI;
    bottomCollar.position.y = -layout.cardHeight * 0.66;
    carouselGroup.add(bottomCollar);

    // Part 5: 6 Radial strut beams + 6 physically curved cards around the tilted cylinder
    const strutGeo = new THREE.BoxGeometry(0.08, 0.08, layout.radius * 0.28);
    const strutMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.86,
      roughness: 0.24,
    });

    const cardFaceGeo = new THREE.CylinderGeometry(
      layout.radius,
      layout.radius,
      layout.cardHeight,
      26,
      1,
      true,
      -layout.arcSpanRad / 2,
      layout.arcSpanRad
    );
    const cardShellGeo = new THREE.CylinderGeometry(
      layout.radius - 0.028,
      layout.radius - 0.028,
      layout.cardHeight + 0.07,
      26,
      1,
      true,
      -layout.arcSpanRad / 2 - 0.015,
      layout.arcSpanRad + 0.03
    );
    const cardShellMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.84,
      roughness: 0.28,
      side: THREE.DoubleSide,
    });

    const cardTextures: THREE.CanvasTexture[] = [];
    const cardFaceMaterials: THREE.MeshStandardMaterial[] = [];
    const clickableMeshes: THREE.Mesh[] = [];

    for (let i = 0; i < count; i++) {
      const card = CYLINDER_CAROUSEL_CARDS[i];
      const angleY = getCardAngleRad(i, count);

      const cardSlot = new THREE.Group();
      cardSlot.rotation.y = angleY;

      const strutTop = new THREE.Mesh(strutGeo, strutMat);
      strutTop.position.set(0, layout.cardHeight * 0.44, layout.radius * 0.8);
      cardSlot.add(strutTop);

      const strutBottom = new THREE.Mesh(strutGeo, strutMat);
      strutBottom.position.set(0, -layout.cardHeight * 0.44, layout.radius * 0.8);
      cardSlot.add(strutBottom);

      const shellMesh = new THREE.Mesh(cardShellGeo, cardShellMat);
      cardSlot.add(shellMesh);

      const tex = createCurvedCardTexture(card, maxAnisotropy);
      cardTextures.push(tex);
      const faceMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: tex,
        metalness: 0.16,
        roughness: 0.34,
        side: THREE.DoubleSide,
      });
      cardFaceMaterials.push(faceMat);

      const faceMesh = new THREE.Mesh(cardFaceGeo, faceMat);
      faceMesh.userData.cardIndex = i;
      clickableMeshes.push(faceMesh);
      cardSlot.add(faceMesh);

      carouselGroup.add(cardSlot);
    }

    // Soft radial contact shadow beneath the tilted cylinder assembly
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.CircleGeometry(layout.radius * 1.15, 36);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, -layout.cardHeight * 0.88, 0);
    scene.add(contactShadow);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let currentRot = 0;
    let targetRot = 0;
    let velocityRot = 0;
    let isDragging = false;
    let dragStartX = 0;
    let lastDragX = 0;
    let totalDragDist = 0;
    let lastHudSyncAt = 0;
    let isInViewport = true;
    let destroyed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastThemeApplied: ThemeMode = themeRef.current;
    let prevNow = performance.now();

    const applyThemeLighting = (mode: ThemeMode) => {
      if (mode === 'light') {
        hemiLight.intensity = 1.35;
        keyLight.intensity = 2.4;
        rimLight.intensity = 1.4;
        shadowMat.opacity = 0.28;
      } else {
        hemiLight.intensity = 1.05;
        keyLight.intensity = 2.25;
        rimLight.intensity = 1.75;
        shadowMat.opacity = 0.42;
      }
    };
    applyThemeLighting(lastThemeApplied);

    function afterDraw(cb: () => void) {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        let attempts = 0;
        const poll = () => {
          if (destroyed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          attempts += 1;
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED && attempts < 14) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 48);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } catch {
        frameId = window.setTimeout(cb, 48);
      }
    }

    function requestRender() {
      if (destroyed || !isInViewport) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame((now) => {
        if (destroyed) return;
        renderDirty = false;
        const dt = Math.min(0.08, Math.max(0.001, (now - prevNow) / 1000));
        prevNow = now;

        if (lastThemeApplied !== themeRef.current) {
          lastThemeApplied = themeRef.current;
          applyThemeLighting(lastThemeApplied);
        }

        let needsMore = false;
        if (autoSpinRef.current && !isDragging) {
          targetRot -= dt * 0.24;
          const step = stepCylinderRotation(
            currentRot,
            targetRot,
            velocityRot,
            dt,
            false
          );
          currentRot = step.rotationRad;
          velocityRot = step.velocityRad;
          needsMore = !isSoftwareGl || renderDirty;
        } else {
          const step = stepCylinderRotation(
            currentRot,
            targetRot,
            velocityRot,
            dt,
            isDragging
          );
          currentRot = step.rotationRad;
          velocityRot = step.velocityRad;
          needsMore = !step.settled || isDragging;
        }

        carouselGroup.rotation.y = currentRot;
        renderer.render(scene, camera);

        const frontIdx = findFrontCardIndex(currentRot, count);
        if (frontIdx !== activeIndexRef.current && now - lastHudSyncAt > 80) {
          lastHudSyncAt = now;
          activeIndexRef.current = frontIdx;
          setActiveIndex(frontIdx);
        }

        const finish = () => {
          renderBusy = false;
          if (!destroyed && isInViewport && (renderDirty || needsMore)) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(finish);
        } else {
          finish();
        }
      });
    }

    requestRenderFnRef.current = requestRender;
    focusCardFnRef.current = (idx: number) => {
      targetRot = getTargetRotationForCard(currentRot, idx, count);
      velocityRot = 0;
      requestRender();
    };

    const canvas = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      lastDragX = e.clientX;
      totalDragDist = 0;
      velocityRot = 0;
      setAutoSpin(false);
      autoSpinRef.current = false;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
      requestRender();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastDragX;
      lastDragX = e.clientX;
      totalDragDist += Math.abs(dx);
      const deltaAngle = dx * 0.0072;
      currentRot += deltaAngle;
      targetRot = currentRot;
      velocityRot = deltaAngle * 24;
      requestRender();
    };

    const finishDrag = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }

      // Distinguish quick tap/click (< 7px travel) from drag gesture
      if (totalDragDist < 7 && Math.abs(e.clientX - dragStartX) < 7) {
        const rect = canvas.getBoundingClientRect();
        _pointerNdc.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        _pointerNdc.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
        _raycaster.setFromCamera(_pointerNdc, camera);
        const hits = _raycaster.intersectObjects(clickableMeshes, false);
        if (hits.length > 0) {
          const hitIdx = Number(hits[0].object.userData.cardIndex ?? 0);
          activeIndexRef.current = hitIdx;
          setActiveIndex(hitIdx);
          targetRot = getTargetRotationForCard(currentRot, hitIdx, count);
          velocityRot = 0;
          requestRender();
          return;
        }
      }

      // Snap gently to the nearest facing card after momentum
      const projected = currentRot + velocityRot * 0.14;
      const snapIdx = findFrontCardIndex(projected, count);
      activeIndexRef.current = snapIdx;
      setActiveIndex(snapIdx);
      targetRot = getTargetRotationForCard(currentRot, snapIdx, count);
      requestRender();
    };

    const onResize = () => {
      const nextW = Math.max(300, mount.clientWidth || window.innerWidth);
      const nextH = Math.max(360, mount.clientHeight || 480);
      updateCameraDistance(nextW, nextH);
      renderer.setSize(nextW, nextH);
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
      );
      requestRender();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          isInViewport = visible;
          if (visible) {
            prevNow = performance.now();
            requestRender();
          }
        },
        { threshold: 0.05 }
      );
      io.observe(section);
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', finishDrag);
    canvas.addEventListener('pointercancel', finishDrag);
    canvas.addEventListener('webglcontextlost', onContextLost);
    window.addEventListener('resize', onResize, { passive: true });

    requestRender();

    return () => {
      destroyed = true;
      focusCardFnRef.current = null;
      requestRenderFnRef.current = null;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      io?.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', finishDrag);
      canvas.removeEventListener('pointercancel', finishDrag);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('resize', onResize);

      coreGeo.dispose();
      coreMat.dispose();
      guideRingGeo.dispose();
      innerRailGeo.dispose();
      collarGeo.dispose();
      strutGeo.dispose();
      strutMat.dispose();
      chromeMat.dispose();
      accentRailMat.dispose();
      cardFaceGeo.dispose();
      cardShellGeo.dispose();
      cardShellMat.dispose();
      for (const tex of cardTextures) tex.dispose();
      for (const mat of cardFaceMaterials) mat.dispose();
      shadowTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (canvas.parentNode === mount) {
        mount.removeChild(canvas);
      }
    };
  }, []);

  const activeCard =
    CYLINDER_CAROUSEL_CARDS[activeIndex] ?? CYLINDER_CAROUSEL_CARDS[0];

  return (
    <section
      ref={sectionRef}
      id="cylinder-carousel"
      data-testid="cylinder-carousel-section"
      data-active-card={activeIndex}
      className="relative overflow-x-clip py-14 sm:py-16 metallic-divider bg-white/92 dark:bg-[#050812]/84"
    >
      <ParallaxHorizon speed={-0.65} className="opacity-22 dark:opacity-42">
        <GlowHorizonFM variant="top" />
      </ParallaxHorizon>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal variant="up" reverseVariant="drop" className="max-w-2xl space-y-2 mb-8">
          <div className="inline-flex items-center gap-2 kicker-mono text-[#2563EB] dark:text-sky-300">
            <Rotate3d className="w-3.5 h-3.5" aria-hidden="true" />
            <span>3D Interactive Reel</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
            Curved Cylinder Carousel
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Drag horizontally or click any curved card wrapped around the tilted 3D cylinder to rotate through key builds, credentials, and field notes.
          </p>
        </Reveal>

        <ParallaxLayer speed={0.08} rangePx={14}>
          <div className="metallic-frame">
            <div className="metallic-frame-inner overflow-hidden">
              {/* Isolated Three.js Canvas Mount */}
              <div className="relative w-full bg-gradient-to-b from-slate-100/90 via-slate-50/75 to-slate-100/90 dark:from-[#040711]/95 dark:via-[#080f24]/90 dark:to-[#040711]/95">
                {webglReady ? (
                  <div
                    ref={mountRef}
                    data-testid="cylinder-carousel-stage"
                    className="relative w-full h-[400px] sm:h-[470px] cursor-grab active:cursor-grabbing select-none touch-pan-y"
                  />
                ) : (
                  <div className="w-full h-[340px] flex flex-col items-center justify-center px-6 text-center space-y-2">
                    <p className="kicker-mono text-sky-400">{activeCard.kicker}</p>
                    <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                      {activeCard.title}
                    </h3>
                    <p className="max-w-md text-sm text-slate-600 dark:text-slate-300">
                      {activeCard.summary}
                    </p>
                  </div>
                )}

                {/* Minimal top-left angle badge without obscuring center cylinder */}
                <div className="pointer-events-none absolute top-3.5 left-4 sm:left-6 flex items-center gap-2 text-[11px] font-mono-tabular text-slate-600 dark:text-slate-300">
                  <span>{activeCard.indexLabel} / 0{CYLINDER_CAROUSEL_CARDS.length}</span>
                  <span aria-hidden="true">·</span>
                  <span>Drag to spin cylinder</span>
                </div>
              </div>

              {/* Synchronized Controls & Active Curved Card Inspector */}
              <div className="border-t border-slate-200/80 dark:border-white/10 px-5 py-5 sm:px-7 sm:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 bg-white/96 dark:bg-[#070b18]/96">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                    <span className="text-[#2563EB] dark:text-sky-300 font-semibold">
                      {activeCard.kicker}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeCard.metric}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeCard.stack}</span>
                  </div>
                  <h3
                    data-testid="cylinder-active-title"
                    className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate"
                  >
                    {activeCard.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                    {activeCard.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <div
                    role="group"
                    aria-label="Cylinder carousel navigation"
                    className="inline-flex items-center gap-1.5"
                  >
                    <MetallicButton
                      type="button"
                      size="icon"
                      viewMode="icon"
                      onClick={() => handleStepCard(-1)}
                      dataTestId="cylinder-prev-btn"
                      ariaLabel="Previous card on tilted cylinder"
                      icon={<ChevronLeft className="w-4 h-4 text-white" aria-hidden="true" />}
                    />

                    <MetallicButton
                      type="button"
                      size="icon"
                      viewMode="icon"
                      active={autoSpin}
                      onClick={() => setAutoSpin((prev) => !prev)}
                      dataTestId="cylinder-autospin-btn"
                      ariaLabel={autoSpin ? 'Pause cylinder spin' : 'Auto-spin cylinder'}
                      icon={
                        autoSpin ? (
                          <Pause className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                        ) : (
                          <Play className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                        )
                      }
                    />

                    <MetallicButton
                      type="button"
                      size="icon"
                      viewMode="icon"
                      onClick={() => handleStepCard(1)}
                      dataTestId="cylinder-next-btn"
                      ariaLabel="Next card on tilted cylinder"
                      icon={<ChevronRight className="w-4 h-4 text-white" aria-hidden="true" />}
                    />
                  </div>

                  <div className="hidden sm:flex items-center gap-1 border-l border-slate-200 dark:border-white/10 pl-2.5">
                    {CYLINDER_CAROUSEL_CARDS.map((card, idx) => (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handleSelectCard(idx)}
                        data-testid={`cylinder-dot-${idx}`}
                        aria-label={`Focus card ${card.indexLabel}: ${card.title}`}
                        aria-pressed={activeIndex === idx}
                        className={`px-2 py-1 rounded-md text-[11px] font-mono-tabular transition-colors cursor-pointer whitespace-nowrap border ${
                          activeIndex === idx
                            ? 'bg-[#2563EB] text-white border-[#2563EB] dark:bg-sky-400 dark:text-slate-950 dark:border-sky-400 font-semibold'
                            : 'text-slate-700 dark:text-slate-300 border-transparent hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/20 hover:bg-slate-100 dark:hover:bg-white/10'
                        }`}
                      >
                        {card.indexLabel}
                      </button>
                    ))}
                  </div>

                  <MetallicButton
                    href={activeCard.href}
                    target={activeCard.external ? '_blank' : undefined}
                    rel={activeCard.external ? 'noopener noreferrer' : undefined}
                    size="sm"
                    active
                    label={activeCard.ctaLabel}
                    icon={<ArrowUpRight className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
                  />
                </div>
              </div>
            </div>
          </div>
        </ParallaxLayer>
      </div>
    </section>
  );
}
