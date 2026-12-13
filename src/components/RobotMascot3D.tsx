import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const HEAD_GLB =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261018_172206_0181329a-86e2-41c9-8ab8-c496f29aaa53.glb';
const ARM_GLB =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261018_172137_cd6086ec-07ef-44dc-bd15-95a450ddaa8c.glb';

// Pre-allocated helpers to avoid per-frame GC allocations
const _box = new THREE.Box3();
const _size = new THREE.Vector3();
const _center = new THREE.Vector3();
const _rayOrigin = new THREE.Vector3();
const _rayDir = new THREE.Vector3();
const _sphereNormal = new THREE.Vector3();

function detectSoftwareWebGl(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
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

function createRadialGlowTexture(
  innerColor: string,
  midColor: string,
  outerColor: string
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.38, midColor);
    g.addColorStop(1, outerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFresnelRimMaterial(
  colorHex = 0x7dd3fc,
  power = 3.2,
  intensity = 0.85
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uPower: { value: power },
      uIntensity: { value: intensity },
    },
    vertexShader: `
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uPower;
      uniform float uIntensity;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float rim = 1.0 - max(0.0, dot(viewDir, normalize(vNormalView)));
        float fresnel = pow(rim, uPower) * uIntensity;
        gl_FragColor = vec4(uColor * fresnel, fresnel);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
}

function createStudioSoftboxEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x030305);

  const softboxSpecs: Array<{
    pos: [number, number, number];
    radius: number;
    color: number;
    intensity: number;
  }> = [
    { pos: [-5.5, 4.8, 4.2], radius: 2.1, color: 0xbae6fd, intensity: 4.5 },
    { pos: [5.5, 4.4, 3.8], radius: 1.9, color: 0xe0e7ff, intensity: 4.2 },
    { pos: [0.0, 6.8, -1.5], radius: 2.6, color: 0xffffff, intensity: 3.4 },
    { pos: [-5.8, -1.5, -3.5], radius: 2.2, color: 0x818cf8, intensity: 3.1 },
    { pos: [5.8, -1.2, -3.2], radius: 2.2, color: 0x38bdf8, intensity: 3.0 },
    { pos: [0.0, -5.5, 2.5], radius: 2.8, color: 0x1e293b, intensity: 1.4 },
  ];

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  for (const spec of softboxSpecs) {
    const geo = new THREE.SphereGeometry(spec.radius, 18, 14);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(spec.color).multiplyScalar(spec.intensity),
    });
    const sphere = new THREE.Mesh(geo, mat);
    sphere.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    envScene.add(sphere);
    disposableGeos.push(geo);
    disposableMats.push(mat);
  }

  const rt = pmrem.fromScene(envScene, 0.02);
  for (const g of disposableGeos) g.dispose();
  for (const m of disposableMats) m.dispose();
  pmrem.dispose();

  return rt.texture;
}

function prepareWeldedGeometry(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const cloned = geometry.clone();
  // Remove tangent or extra attributes that can conflict during mergeVertices
  if (cloned.attributes.tangent) {
    cloned.deleteAttribute('tangent');
  }
  let welded = cloned;
  try {
    welded = mergeVertices(cloned, 1e-3);
    if (welded !== cloned) cloned.dispose();
  } catch {
    welded = cloned;
  }
  welded.computeVertexNormals();
  return welded;
}

function buildProceduralFallbackHead(): THREE.Group {
  const group = new THREE.Group();
  const hullGeo = new THREE.SphereGeometry(0.68, 44, 34);
  hullGeo.scale(1.04, 0.96, 0.95);
  const hullMesh = new THREE.Mesh(hullGeo);
  group.add(hullMesh);

  const earGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.16, 24);
  earGeo.rotateZ(Math.PI / 2);
  const leftEar = new THREE.Mesh(earGeo);
  leftEar.position.set(-0.71, 0, 0);
  const rightEar = new THREE.Mesh(earGeo.clone());
  rightEar.position.set(0.71, 0, 0);
  group.add(leftEar, rightEar);

  const antGeo = new THREE.CylinderGeometry(0.024, 0.036, 0.34, 14);
  const leftAnt = new THREE.Mesh(antGeo);
  leftAnt.position.set(-0.34, 0.72, -0.02);
  leftAnt.rotation.z = 0.24;
  const rightAnt = new THREE.Mesh(antGeo.clone());
  rightAnt.position.set(0.34, 0.72, -0.02);
  rightAnt.rotation.z = -0.24;
  group.add(leftAnt, rightAnt);

  return group;
}

function buildProceduralFallbackArm(): THREE.Group {
  const group = new THREE.Group();
  const armGeo = new THREE.CapsuleGeometry(0.22, 0.56, 14, 24);
  const armMesh = new THREE.Mesh(armGeo);
  group.add(armMesh);
  return group;
}

function findAntennaTips(
  root: THREE.Object3D
): { left: THREE.Vector3; right: THREE.Vector3 } {
  root.updateMatrixWorld(true);
  const leftCandidates: THREE.Vector3[] = [];
  const rightCandidates: THREE.Vector3[] = [];
  const tmp = new THREE.Vector3();

  let maxYLeft = -Infinity;
  let maxYRight = -Infinity;

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
    const pos = obj.geometry.attributes.position;
    if (!pos) return;
    for (let i = 0; i < pos.count; i++) {
      tmp.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
      if (tmp.x < -0.08 && tmp.y > maxYLeft) maxYLeft = tmp.y;
      if (tmp.x > 0.08 && tmp.y > maxYRight) maxYRight = tmp.y;
    }
  });

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
    const pos = obj.geometry.attributes.position;
    if (!pos) return;
    for (let i = 0; i < pos.count; i++) {
      tmp.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
      if (tmp.x < -0.08 && tmp.y >= maxYLeft - 0.03) {
        leftCandidates.push(tmp.clone());
      }
      if (tmp.x > 0.08 && tmp.y >= maxYRight - 0.03) {
        rightCandidates.push(tmp.clone());
      }
    }
  });

  const avg = (pts: THREE.Vector3[], fallback: THREE.Vector3) => {
    if (!pts.length) return fallback;
    const sum = new THREE.Vector3();
    for (const p of pts) sum.add(p);
    return sum.divideScalar(pts.length);
  };

  return {
    left: avg(leftCandidates, new THREE.Vector3(-0.37, 0.88, -0.02)),
    right: avg(rightCandidates, new THREE.Vector3(0.37, 0.88, -0.02)),
  };
}

function createWrappedVisorGeometry(
  width: number,
  height: number,
  cornerRadius: number,
  radius: number,
  zOffset: number,
  targetMeshes: THREE.Mesh[]
): THREE.BufferGeometry {
  const segX = 44;
  const segY = 26;
  const positions: number[] = [];
  const uvs: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  const raycaster = new THREE.Raycaster();
  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const innerW = Math.max(0.01, halfW - cornerRadius);
  const innerH = Math.max(0.01, halfH - cornerRadius);

  const clampRoundedRect = (x: number, y: number): [number, number] => {
    const cx = THREE.MathUtils.clamp(x, -innerW, innerW);
    const cy = THREE.MathUtils.clamp(y, -innerH, innerH);
    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > cornerRadius && dist > 1e-6) {
      return [cx + (dx / dist) * cornerRadius, cy + (dy / dist) * cornerRadius];
    }
    return [x, y];
  };

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const rawY = (v - 0.5) * height;
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const rawX = (u - 0.5) * width;
      const [px, py] = clampRoundedRect(rawX, rawY);

      let surfaceZ = Math.sqrt(Math.max(0.04, radius * radius - px * px - py * py));
      if (targetMeshes.length > 0) {
        _rayOrigin.set(px, py, 3.0);
        _rayDir.set(0, 0, -1);
        raycaster.set(_rayOrigin, _rayDir);
        const hits = raycaster.intersectObjects(targetMeshes, false);
        if (hits.length > 0 && hits[0].point.z > 0.15) {
          surfaceZ = hits[0].point.z;
        }
      }

      _sphereNormal.set(px, py * 1.05, surfaceZ).normalize();
      const vx = px + _sphereNormal.x * zOffset;
      const vy = py + _sphereNormal.y * zOffset;
      const vz = surfaceZ + _sphereNormal.z * zOffset;

      positions.push(vx, vy, vz);
      normals.push(_sphereNormal.x, _sphereNormal.y, _sphereNormal.z);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + 1;
      const c = (iy + 1) * (segX + 1) + ix;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

interface EyeNodes {
  blinkGroup: THREE.Group;
  pupilWrap: THREE.Group;
}

function createTrackingEye(
  xOffset: number,
  yOffset: number,
  zPos: number,
  glowTexture: THREE.Texture
): EyeNodes {
  const eyeRoot = new THREE.Group();
  eyeRoot.position.set(xOffset, yOffset, zPos);
  eyeRoot.rotation.y = xOffset * 0.28;

  const blinkGroup = new THREE.Group();
  eyeRoot.add(blinkGroup);

  const haloMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthTest: false,
    depthWrite: false,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(0.32, 0.32, 1);
  halo.renderOrder = 9;
  blinkGroup.add(halo);

  const ringGeo = new THREE.RingGeometry(0.068, 0.082, 32);
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.55, 0.96, 1.38),
    transparent: true,
    opacity: 0.95,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.renderOrder = 10;
  blinkGroup.add(ring);

  const irisGeo = new THREE.CircleGeometry(0.066, 32);
  const irisMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.18, 0.65, 1.05),
    transparent: true,
    opacity: 0.9,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const iris = new THREE.Mesh(irisGeo, irisMat);
  iris.position.z = 0.002;
  iris.renderOrder = 10;
  blinkGroup.add(iris);

  const pupilWrap = new THREE.Group();
  pupilWrap.position.z = 0.005;
  blinkGroup.add(pupilWrap);

  const pupilGeo = new THREE.CircleGeometry(0.032, 24);
  const pupilMat = new THREE.MeshBasicMaterial({
    color: 0x050814,
    depthTest: false,
    depthWrite: false,
  });
  const pupil = new THREE.Mesh(pupilGeo, pupilMat);
  pupil.renderOrder = 11;
  pupilWrap.add(pupil);

  const coreGeo = new THREE.CircleGeometry(0.015, 20);
  const coreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.95, 1.25, 1.45),
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.z = 0.001;
  core.renderOrder = 12;
  pupilWrap.add(core);

  const glintGeo = new THREE.CircleGeometry(0.012, 16);
  const glintMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.4, 1.45, 1.5),
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const glint = new THREE.Mesh(glintGeo, glintMat);
  glint.position.set(0.02, 0.02, 0.002);
  glint.renderOrder = 13;
  pupilWrap.add(glint);

  // Store root inside userData so caller can mount eyeRoot cleanly
  blinkGroup.userData.root = eyeRoot;
  return { blinkGroup, pupilWrap };
}

export function RobotMascot3D() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    let cancelled = false;
    let rafId = 0;
    let timeoutId = 0;
    let isVisible = true;
    const isSoftwareGl = detectSoftwareWebGl();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const motionDamp = prefersReducedMotion ? 0.25 : 1;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060812);

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 320);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.05, 4.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const envMap = createStudioSoftboxEnv(renderer);
    scene.environment = envMap;

    const hemiLight = new THREE.HemisphereLight(0xbbe6ff, 0x1a153a, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.2);
    keyLight.position.set(2.8, 3.6, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x818cf8, 1.25);
    rimLight.position.set(-3.2, 2.2, -3.0);
    scene.add(rimLight);

    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.55,
      0.4,
      0.92
    );
    const outputPass = new OutputPass();
    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);

    const glowTex = createRadialGlowTexture(
      'rgba(125, 211, 252, 0.95)',
      'rgba(56, 189, 248, 0.38)',
      'rgba(6, 8, 18, 0)'
    );
    const floorGlowTex = createRadialGlowTexture(
      'rgba(99, 102, 241, 0.34)',
      'rgba(56, 189, 248, 0.14)',
      'rgba(6, 8, 18, 0)'
    );

    const robotRoot = new THREE.Group();
    scene.add(robotRoot);

    const headPivot = new THREE.Group();
    robotRoot.add(headPivot);

    const leftArmPivot = new THREE.Group();
    const rightArmPivot = new THREE.Group();
    robotRoot.add(leftArmPivot, rightArmPivot);

    const bgGlowMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0x6366f1,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const bgGlow = new THREE.Sprite(bgGlowMat);
    bgGlow.position.set(0, 0.05, -1.6);
    bgGlow.scale.set(3.5, 3.5, 1);
    scene.add(bgGlow);

    const floorGeo = new THREE.PlaneGeometry(2.5, 1.5);
    const floorMat = new THREE.MeshBasicMaterial({
      map: floorGlowTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const floorGlow = new THREE.Mesh(floorGeo, floorMat);
    floorGlow.rotation.x = -Math.PI * 0.44;
    floorGlow.position.set(0, -1.16, 0.1);
    scene.add(floorGlow);

    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1e2538,
      metalness: 0.32,
      roughness: 0.26,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.35,
    });

    const fresnelRimMat = createFresnelRimMaterial(0x7dd3fc, 3.0, 0.75);

    let eyePairs: EyeNodes[] = [];

    const setupRobotGeometry = (
      headSource: THREE.Object3D,
      leftArmSource: THREE.Object3D,
      rightArmSource: THREE.Object3D
    ) => {
      if (cancelled) return;

      // Normalize head
      _box.setFromObject(headSource);
      _box.getCenter(_center);
      _box.getSize(_size);
      const headMaxDim = Math.max(_size.x, _size.y, _size.z) || 1;
      const headScale = 1.48 / headMaxDim;
      headSource.position.sub(_center).multiplyScalar(headScale);
      headSource.scale.multiplyScalar(headScale);
      headSource.updateMatrixWorld(true);

      const headMeshes: THREE.Mesh[] = [];
      headSource.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.geometry) {
          obj.geometry = prepareWeldedGeometry(obj.geometry);
          obj.material = bodyMaterial;
          headMeshes.push(obj);

          const rimShell = new THREE.Mesh(obj.geometry, fresnelRimMat);
          rimShell.scale.setScalar(1.003);
          rimShell.renderOrder = 2;
          obj.add(rimShell);
        }
      });
      headPivot.add(headSource);

      // Compute exact spherical front radius R via raycast at (0,0)
      let frontRadius = 0.65;
      if (headMeshes.length > 0) {
        const raycaster = new THREE.Raycaster(
          new THREE.Vector3(0, 0, 3),
          new THREE.Vector3(0, 0, -1)
        );
        const hits = raycaster.intersectObjects(headMeshes, false);
        if (hits.length > 0 && hits[0].point.z > 0.2) {
          frontRadius = hits[0].point.z;
        }
      }

      // Wrapped visor bezel & dark glass
      const bezelGeo = createWrappedVisorGeometry(
        0.92,
        0.46,
        0.19,
        frontRadius,
        0.014,
        headMeshes
      );
      const bezelMat = new THREE.MeshPhysicalMaterial({
        color: 0x334155,
        metalness: 0.75,
        roughness: 0.2,
        clearcoat: 0.8,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
      bezelMesh.renderOrder = 3;
      headPivot.add(bezelMesh);

      const glassGeo = createWrappedVisorGeometry(
        0.84,
        0.38,
        0.16,
        frontRadius,
        0.024,
        headMeshes
      );
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x040711,
        metalness: 0.1,
        roughness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.8,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const glassMesh = new THREE.Mesh(glassGeo, glassMat);
      glassMesh.renderOrder = 4;
      headPivot.add(glassMesh);

      // Tracking eyes centered on visor glass front
      const eyeZ = frontRadius + 0.042;
      const leftEye = createTrackingEye(-0.18, 0.0, eyeZ, glowTex);
      const rightEye = createTrackingEye(0.18, 0.0, eyeZ, glowTex);
      headPivot.add(leftEye.blinkGroup.userData.root as THREE.Object3D);
      headPivot.add(rightEye.blinkGroup.userData.root as THREE.Object3D);
      eyePairs = [leftEye, rightEye];

      // Antenna tip balls + glowing sprites positioned at GLB antenna extrema
      const tips = findAntennaTips(headSource);
      const tipBallGeo = new THREE.SphereGeometry(0.052, 20, 16);
      const tipBallMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(0.85, 1.32, 1.6),
        toneMapped: false,
      });

      for (const tipPos of [tips.left, tips.right]) {
        const ball = new THREE.Mesh(tipBallGeo, tipBallMat);
        ball.position.copy(tipPos).add(new THREE.Vector3(0, 0.015, 0));
        headPivot.add(ball);

        const tipGlow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: 0x7dd3fc,
            transparent: true,
            opacity: 0.72,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        tipGlow.position.copy(ball.position);
        tipGlow.scale.set(0.32, 0.32, 1);
        headPivot.add(tipGlow);
      }

      // Normalize left & right arms
      const prepArm = (armObj: THREE.Object3D, pivot: THREE.Group, side: -1 | 1) => {
        _box.setFromObject(armObj);
        _box.getCenter(_center);
        _box.getSize(_size);
        const armMax = Math.max(_size.x, _size.y, _size.z) || 1;
        const armScale = 0.62 / armMax;
        armObj.position.sub(_center).multiplyScalar(armScale);
        armObj.scale.multiplyScalar(armScale);
        armObj.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj.geometry) {
            obj.geometry = prepareWeldedGeometry(obj.geometry);
            obj.material = bodyMaterial;
            const rimShell = new THREE.Mesh(obj.geometry, fresnelRimMat);
            rimShell.scale.setScalar(1.004);
            rimShell.renderOrder = 2;
            obj.add(rimShell);
          }
        });
        pivot.add(armObj);
        pivot.position.set(side * 0.94, -0.36, 0.08);
        pivot.rotation.z = side * -0.18;
      };

      prepArm(leftArmSource, leftArmPivot, -1);
      prepArm(rightArmSource, rightArmPivot, 1);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      setIsLoaded(true);
    };

    const loader = new GLTFLoader();
    const loadGlb = (url: string) =>
      new Promise<THREE.Group>((resolve, reject) => {
        loader.load(url, (gltf) => resolve(gltf.scene), undefined, reject);
      });

    void Promise.allSettled([loadGlb(HEAD_GLB), loadGlb(ARM_GLB)]).then(
      ([headRes, armRes]) => {
        if (cancelled) return;
        const headObj =
          headRes.status === 'fulfilled' ? headRes.value : buildProceduralFallbackHead();
        const armBase =
          armRes.status === 'fulfilled' ? armRes.value : buildProceduralFallbackArm();
        const leftArm = armBase.clone(true);
        const rightArm = armBase.clone(true);
        setupRobotGeometry(headObj, leftArm, rightArm);
      }
    );

    // Responsive framing inside the hero stage
    const updateSize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 260);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      const aspectRatio = w / h;
      camera.position.z = aspectRatio < 0.95 ? 4.9 : 4.25;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.resolution.set(w, h);
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
    updateSize();

    // Pointer tracking across window so cursor movement anywhere steers head + pupils
    let pointerX = 0;
    let pointerY = 0;
    let lastInteractMs = performance.now();

    const updatePointerFromClient = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const nx = THREE.MathUtils.clamp((clientX - cx) / Math.max(window.innerWidth * 0.45, 220), -1, 1);
      const ny = THREE.MathUtils.clamp((clientY - cy) / Math.max(window.innerHeight * 0.45, 220), -1, 1);
      pointerX = nx;
      pointerY = -ny;
      lastInteractMs = performance.now();
    };

    const onPointerMove = (e: PointerEvent) => updatePointerFromClient(e.clientX, e.clientY);
    const onPointerDown = (e: PointerEvent) => updatePointerFromClient(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    // Blink scheduler (2.5 - 6s random interval)
    let nextBlinkAt = performance.now() + 2600;
    let blinkProgress = 1; // 1 = open, 0.06 = closed

    // IntersectionObserver pause when offscreen
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const wasVisible = isVisible;
        isVisible = entry.isIntersecting;
        if (isVisible && !wasVisible && !cancelled) {
          lastTime = performance.now();
          scheduleNext();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    // Software WebGL loop pacing via fenceSync (threejs skill §2.3)
    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (cancelled) return;
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            timeoutId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            timeoutId = window.setTimeout(cb, 80);
          }
        };
        timeoutId = window.setTimeout(poll, 5);
      } else {
        timeoutId = window.setTimeout(cb, 80);
      }
    };

    let lastTime = performance.now();
    let elapsed = 0;

    const scheduleNext = () => {
      if (cancelled || !isVisible) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (cancelled || !isVisible) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      // Idle look-around after 3.5s of no pointer movement
      const idleSec = (now - lastInteractMs) / 1000;
      const targetX =
        idleSec > 3.5 ? Math.sin(elapsed * 0.75) * 0.42 : pointerX;
      const targetY =
        idleSec > 3.5 ? Math.sin(elapsed * 1.15) * 0.18 : pointerY;

      const dampFactor = 1 - Math.exp(-7.5 * motionDamp * dt);
      const eyeDamp = 1 - Math.exp(-12 * motionDamp * dt);

      // Head rotation toward pointer
      const targetRotY = targetX * 0.42 * motionDamp;
      const targetRotX = -targetY * 0.24 * motionDamp;
      headPivot.rotation.y += (targetRotY - headPivot.rotation.y) * dampFactor;
      headPivot.rotation.x += (targetRotX - headPivot.rotation.x) * dampFactor;
      headPivot.position.y = Math.sin(elapsed * 1.65) * 0.032 * motionDamp;

      // Floating dual arms bobbing out of phase + subtle sway
      leftArmPivot.position.y = -0.36 + Math.sin(elapsed * 2.15) * 0.075 * motionDamp;
      rightArmPivot.position.y = -0.36 + Math.sin(elapsed * 2.15 + 1.15) * 0.075 * motionDamp;
      leftArmPivot.rotation.x = Math.sin(elapsed * 1.4) * 0.08 * motionDamp - targetY * 0.08;
      rightArmPivot.rotation.x = Math.cos(elapsed * 1.4) * 0.08 * motionDamp - targetY * 0.08;

      // Subtle whole-group float
      robotRoot.position.y = 0.08 + Math.sin(elapsed * 1.3) * 0.025 * motionDamp;

      // Blink state machine
      if (now >= nextBlinkAt) {
        const blinkElapsed = (now - nextBlinkAt) / 1000;
        if (blinkElapsed < 0.075) {
          blinkProgress = THREE.MathUtils.lerp(1, 0.06, blinkElapsed / 0.075);
        } else if (blinkElapsed < 0.16) {
          blinkProgress = THREE.MathUtils.lerp(0.06, 1, (blinkElapsed - 0.075) / 0.085);
        } else {
          blinkProgress = 1;
          nextBlinkAt = now + 2500 + Math.random() * 3500;
        }
      } else {
        blinkProgress = 1;
      }

      // Pupil tracking + blink scale
      const pupilTargetX = targetX * 0.024;
      const pupilTargetY = targetY * 0.018;
      for (const eye of eyePairs) {
        eye.blinkGroup.scale.y = blinkProgress;
        eye.pupilWrap.position.x += (pupilTargetX - eye.pupilWrap.position.x) * eyeDamp;
        eye.pupilWrap.position.y += (pupilTargetY - eye.pupilWrap.position.y) * eyeDamp;
      }

      if (isSoftwareGl) {
        renderer.render(scene, camera);
      } else {
        composer.render();
      }

      scheduleNext();
    };

    lastTime = performance.now();
    tick();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('touchmove', onTouchMove);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        } else if (obj instanceof THREE.Sprite) {
          obj.material?.dispose();
        }
      });

      glowTex.dispose();
      floorGlowTex.dispose();
      envMap.dispose();
      composer.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      id="hero-robot-stage"
      data-testid="robot-mascot-stage"
      className="relative w-full h-full min-h-[340px] sm:min-h-[380px] lg:min-h-[430px] rounded-2xl overflow-hidden border border-white/15 bg-[#060812] shadow-2xl"
    >
      <div ref={stageRef} className="w-full h-full min-h-[340px] sm:min-h-[380px] lg:min-h-[430px]" />

      {!isLoaded && (
        <div
          id="iris-loader"
          aria-live="polite"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#060812]/80"
        >
          <div className="iris-spinner" aria-hidden="true" />
          <span className="kicker-mono text-sky-300/80">Initializing 3D Assistant</span>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-3 bg-gradient-to-t from-[#060812]/90 via-[#060812]/40 to-transparent">
        <span className="kicker-mono text-sky-300/90">Interactive 3D AI Core</span>
        <span className="text-[11px] font-medium text-white/60">Move cursor to interact</span>
      </div>
    </div>
  );
}
