import { FC, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import {
  createFresnelRimMaterial,
  createKnurledCapTexture,
  createRoundedRectPlaneGeometry,
} from './coffeeProcedural';

export type BottleFlavor = 'spanish' | 'choco';

interface PsalmLatteBottleProps {
  flavor: BottleFlavor;
  reduceMotion?: boolean;
  onDragChange?: (dragging: boolean) => void;
}

const BOTTLE_LIQUID_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vLocalPos = position;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const BOTTLE_LIQUID_FRAGMENT_SHADER = /* glsl */ `
  uniform float uFlavor;

  varying vec3 vLocalPos;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3D(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);

    return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise3D(p);
      p = p * 2.05 + vec3(1.7, 9.2, 4.3);
      a *= 0.5;
    }
    return v;
  }

  vec3 srgbToLinear(vec3 c) {
    return pow(max(c, vec3(0.0)), vec3(2.2));
  }

  void main() {
    // Normalized vertical coordinate inside liquid core (-0.70 to +0.70)
    float h = clamp((vLocalPos.y + 0.70) / 1.40, 0.0, 1.0);
    float swirl = fbm3(vLocalPos * 3.4);

    // Spanish Latte: creamy condensed-milk base -> golden caramel latte
    vec3 spanishBot = srgbToLinear(vec3(0.925, 0.855, 0.733));
    vec3 spanishTop = srgbToLinear(vec3(0.843, 0.722, 0.541)); // #d7b88a
    vec3 spanishCol = mix(spanishBot, spanishTop, smoothstep(0.04, 0.55, h + (swirl - 0.5) * 0.2));

    // Choco Drizzle: velvety dark chocolate with darker cocoa drizzle streaks
    vec3 chocoBase = srgbToLinear(vec3(0.290, 0.165, 0.106)); // #4a2a1b
    vec3 chocoDeep = srgbToLinear(vec3(0.118, 0.055, 0.031)); // #1e0e08
    float streakCoord = atan(vLocalPos.z, vLocalPos.x) * 4.2 + sin(vLocalPos.y * 5.0 + swirl * 3.5) * 0.65;
    float drizzle = smoothstep(0.58, 0.75, fbm3(vec3(streakCoord, vLocalPos.y * 1.1, 2.3)));
    vec3 chocoCol = mix(chocoBase, chocoDeep, drizzle * 0.82);

    vec3 baseColor = mix(spanishCol, chocoCol, clamp(uFlavor, 0.0, 1.0));

    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewDir);
    vec3 Lkey = normalize(vec3(0.55, 0.75, 0.62));
    vec3 Lrim = normalize(vec3(-0.7, 0.35, -0.55));
    vec3 H = normalize(Lkey + V);

    float diff = max(dot(N, Lkey), 0.0);
    float rim = max(dot(N, Lrim), 0.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);
    float spec = pow(max(dot(N, H), 0.0), 54.0);

    vec3 lighting = vec3(1.0, 0.97, 0.92) * (0.46 + 0.64 * diff) + vec3(0.85, 0.93, 0.90) * (0.24 * rim);
    vec3 sss = baseColor * vec3(1.28, 1.05, 0.82) * fresnel * 0.36;
    vec3 finalColor = baseColor * lighting + sss + vec3(0.18, 0.16, 0.14) * spec;

    gl_FragColor = vec4(finalColor, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const MENISCUS_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const MENISCUS_FRAGMENT_SHADER = /* glsl */ `
  uniform float uFlavor;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  vec3 srgbToLinear(vec3 c) {
    return pow(max(c, vec3(0.0)), vec3(2.2));
  }

  void main() {
    // Distance from rounded-rect perimeter (0 at center, 1 at edge)
    vec2 centered = (vUv - 0.5) * 2.0;
    float edgeDist = max(abs(centered.x), abs(centered.y));
    float cornerDist = length(max(abs(centered) - vec2(0.72, 0.65), 0.0)) / 0.35;
    float edge = clamp(max(edgeDist, cornerDist), 0.0, 1.0);

    float microBubbles = noise2D(vUv * 26.0) * 0.55 + noise2D(vUv * 58.0) * 0.45;
    float foamMask = smoothstep(0.66, 0.96, edge + (microBubbles - 0.5) * 0.16);

    // Spanish Latte surface & milk-foam ring
    vec3 spanishSurf = srgbToLinear(vec3(0.83, 0.70, 0.52));
    vec3 spanishFoam = srgbToLinear(vec3(0.96, 0.91, 0.82));
    vec3 spanishCol = mix(spanishSurf, spanishFoam, foamMask * 0.85);

    // Choco Drizzle surface & cocoa-crema foam ring
    vec3 chocoSurf = srgbToLinear(vec3(0.27, 0.15, 0.095));
    vec3 chocoFoam = srgbToLinear(vec3(0.56, 0.40, 0.30));
    vec3 chocoCol = mix(chocoSurf, chocoFoam, foamMask * 0.82);

    vec3 baseColor = mix(spanishCol, chocoCol, clamp(uFlavor, 0.0, 1.0));

    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewDir);
    vec3 Lkey = normalize(vec3(0.45, 0.85, 0.55));
    vec3 H = normalize(Lkey + V);

    float diff = max(dot(N, Lkey), 0.0);
    float specPower = mix(84.0, 18.0, foamMask);
    float specStrength = mix(0.32, 0.08, foamMask);
    float spec = pow(max(dot(N, H), 0.0), specPower) * specStrength;

    vec3 finalColor = baseColor * (0.58 + 0.52 * diff) + vec3(1.0, 0.97, 0.92) * spec;

    gl_FragColor = vec4(finalColor, 0.98);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const FOAM_RING_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FOAM_RING_FRAGMENT_SHADER = /* glsl */ `
  uniform float uFlavor;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }

  float waveNoise(float x) {
    float i = floor(x);
    float f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(hash11(i), hash11(i + 1.0), f);
  }

  vec3 srgbToLinear(vec3 c) {
    return pow(max(c, vec3(0.0)), vec3(2.2));
  }

  void main() {
    // Organic clinging milk-foam meniscus height along the bottle perimeter
    float wave = waveNoise(vUv.x * 18.0) * 0.55 + waveNoise(vUv.x * 42.0) * 0.3 + sin(vUv.x * 6.28318 * 3.0) * 0.15;
    float topCutoff = 0.38 + wave * 0.48;
    float alphaTop = 1.0 - smoothstep(topCutoff - 0.18, topCutoff, vUv.y);
    float alphaBot = smoothstep(0.0, 0.14, vUv.y);
    float alpha = alphaTop * alphaBot * 0.72;

    if (alpha < 0.02) discard;

    vec3 spanishFoam = srgbToLinear(vec3(0.95, 0.90, 0.80));
    vec3 chocoFoam = srgbToLinear(vec3(0.55, 0.40, 0.30));
    vec3 baseColor = mix(spanishFoam, chocoFoam, clamp(uFlavor, 0.0, 1.0));

    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewDir);
    vec3 Lkey = normalize(vec3(0.5, 0.75, 0.6));
    float diff = max(dot(N, Lkey), 0.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.2);

    vec3 finalColor = baseColor * (0.62 + 0.48 * diff) + vec3(0.14, 0.12, 0.10) * fresnel;

    gl_FragColor = vec4(finalColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;

  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  return shape;
}

/**
 * Builds a slightly concave rounded-rectangle meniscus top surface geometry (horizontal in XZ).
 */
function createMeniscusSurfaceGeometry(
  width: number,
  depth: number,
  radius: number,
): THREE.BufferGeometry {
  const geo = createRoundedRectPlaneGeometry(width, depth, radius);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const hw = width / 2;
  const hd = depth / 2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const nx = Math.abs(x) / hw;
    const nz = Math.abs(z) / hd;
    const edgeFactor = Math.max(nx, nz);
    // Subtle capillary rise at the PET wall edges
    const lift = Math.pow(THREE.MathUtils.clamp(edgeFactor, 0, 1), 3.0) * 0.022;
    pos.setY(i, lift);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an open vertical ribbon along a rounded rectangle perimeter for the clinging foam ring.
 */
function createRoundedRectRibbonGeometry(
  width: number,
  depth: number,
  radius: number,
  height: number,
  segments = 96,
): THREE.BufferGeometry {
  const shape = createRoundedRectShape(width, depth, radius);
  const pts = shape.getSpacedPoints(segments);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const pt = pts[i % pts.length];
    const u = i / segments;
    // Bottom vertex (y = 0) and top vertex (y = height)
    positions.push(pt.x, 0, pt.y);
    uvs.push(u, 0);

    positions.push(pt.x, height, pt.y);
    uvs.push(u, 1);
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = (i + 1) * 2;
    const d = c + 1;
    indices.push(a, c, b);
    indices.push(b, c, d);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an embossed clear PET base foot rim around the bottom perimeter of the flask.
 */
function createBaseRimGeometry(): THREE.BufferGeometry {
  const outer = createRoundedRectShape(1.12, 0.78, 0.21);
  const innerHole = new THREE.Path();
  const iw = 0.88;
  const ih = 0.54;
  const ir = 0.14;
  const ix = -iw / 2;
  const iy = -ih / 2;

  innerHole.moveTo(ix + ir, iy);
  innerHole.lineTo(ix + iw - ir, iy);
  innerHole.quadraticCurveTo(ix + iw, iy, ix + iw, iy + ir);
  innerHole.lineTo(ix + iw, iy + ih - ir);
  innerHole.quadraticCurveTo(ix + iw, iy + ih, ix + iw - ir, iy + ih);
  innerHole.lineTo(ix + ir, iy + ih);
  innerHole.quadraticCurveTo(ix, iy + ih, ix, iy + ih - ir);
  innerHole.lineTo(ix, iy + ir);
  innerHole.quadraticCurveTo(ix, iy, ix + ir, iy);
  outer.holes.push(innerHole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.016,
    bevelSegments: 4,
    curveSegments: 14,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

function buildBottleLabelTexture(flavor: BottleFlavor): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const title = flavor === 'spanish' ? 'SPANISH LATTE' : 'CHOCO DRIZZLE';
  const subtitle =
    flavor === 'spanish' ? 'ESPRESSO · CONDENSED MILK' : 'SIGNATURE DARK CHOCOLATE';

  const drawLabel = (logoImg?: HTMLImageElement) => {
    if (!ctx) return;

    // Clean warm-white paper stock
    ctx.fillStyle = '#f8f6f0';
    ctx.fillRect(0, 0, 1024, 1280);

    // Subtle paper fiber grain
    for (let i = 0; i < 900; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const x = (s1 - Math.floor(s1)) * 1024;
      const y = (s2 - Math.floor(s2)) * 1280;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(60,45,30,0.025)' : 'rgba(255,255,255,0.04)';
      ctx.fillRect(x, y, 3, 2);
    }

    // Crisp outer botanical border & inner gold rule
    ctx.strokeStyle = '#154230';
    ctx.lineWidth = 10;
    ctx.strokeRect(42, 42, 940, 1196);

    ctx.strokeStyle = '#c6a255';
    ctx.lineWidth = 3;
    ctx.strokeRect(66, 66, 892, 1148);

    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(512, 300, 178, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(logoImg, 334, 122, 356, 356);
      ctx.restore();
    }

    ctx.fillStyle = '#154230';
    ctx.textAlign = 'center';
    ctx.font = '700 66px Georgia, serif';
    ctx.fillText('PSALM 23:5', 512, 588);

    // Thin horizontal rule with tiny end-dots (matching coffee-latte.jpg)
    ctx.fillStyle = '#2d221b';
    ctx.fillRect(260, 636, 504, 3);
    ctx.beginPath();
    ctx.arc(260, 637.5, 6, 0, Math.PI * 2);
    ctx.arc(764, 637.5, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1f1813';
    ctx.font = '700 58px system-ui, sans-serif';
    ctx.fillText(title, 512, 728);

    ctx.fillStyle = '#2d221b';
    ctx.fillRect(260, 774, 504, 3);
    ctx.beginPath();
    ctx.arc(260, 775.5, 6, 0, Math.PI * 2);
    ctx.arc(764, 775.5, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5b4c3f';
    ctx.font = '600 32px system-ui, sans-serif';
    ctx.fillText(subtitle, 512, 858);

    ctx.fillStyle = '#154230';
    ctx.font = '600 28px system-ui, sans-serif';
    ctx.fillText('CONSUME AFTER OPENING', 512, 1020);
    ctx.font = '500 26px system-ui, sans-serif';
    ctx.fillText('CRAFTED FRESH DAILY · CALAMBA · LIPA', 512, 1072);

    texture.needsUpdate = true;
  };

  drawLabel();

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => drawLabel(img);
  img.src = '/logo.png';

  return texture;
}

export const PsalmLatteBottle: FC<PsalmLatteBottleProps> = ({
  flavor,
  reduceMotion = false,
  onDragChange,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const dropletsRef = useRef<THREE.InstancedMesh>(null);
  const gl = useThree((state) => state.gl);

  // 360-degree drag-to-rotate state with inertia damping
  const isDraggingRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const dragAngleRef = useRef({ x: 0, y: -0.22 });
  const velocityRef = useRef({ x: 0, y: 0 });
  const onDragChangeRef = useRef(onDragChange);
  onDragChangeRef.current = onDragChange;

  useEffect(() => {
    const dom = gl.domElement;

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDraggingRef.current = true;
      pointerIdRef.current = e.pointerId;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      velocityRef.current = { x: 0, y: 0 };
      try {
        dom.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on synthetic events
      }
      onDragChangeRef.current?.(true);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      if (pointerIdRef.current !== null && e.pointerId !== pointerIdRef.current) return;

      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      const deltaYaw = dx * 0.0115;
      const deltaPitch = dy * 0.0075;

      dragAngleRef.current.y += deltaYaw;
      dragAngleRef.current.x = THREE.MathUtils.clamp(
        dragAngleRef.current.x + deltaPitch,
        -0.44,
        0.52,
      );

      // Exponentially smoothed angular velocity for crisp flick inertia
      velocityRef.current.y = THREE.MathUtils.lerp(velocityRef.current.y, deltaYaw, 0.55);
      velocityRef.current.x = THREE.MathUtils.lerp(velocityRef.current.x, deltaPitch, 0.55);
    };

    const endDrag = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      if (pointerIdRef.current !== null && e.pointerId !== pointerIdRef.current) return;
      isDraggingRef.current = false;
      try {
        if (pointerIdRef.current !== null && dom.hasPointerCapture(pointerIdRef.current)) {
          dom.releasePointerCapture(pointerIdRef.current);
        }
      } catch {
        // Ignore release errors
      }
      pointerIdRef.current = null;
      onDragChangeRef.current?.(false);
    };

    dom.addEventListener('pointerdown', handlePointerDown);
    dom.addEventListener('pointermove', handlePointerMove);
    dom.addEventListener('pointerup', endDrag);
    dom.addEventListener('pointercancel', endDrag);

    return () => {
      dom.removeEventListener('pointerdown', handlePointerDown);
      dom.removeEventListener('pointermove', handlePointerMove);
      dom.removeEventListener('pointerup', endDrag);
      dom.removeEventListener('pointercancel', endDrag);
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        onDragChangeRef.current?.(false);
      }
    };
  }, [gl]);

  const { glassGeo, liquidGeo, labelGeo, meniscusGeo, foamRingGeo, baseRimGeo, dropletGeo } =
    useMemo(() => {
      const outerShape = createRoundedRectShape(1.06, 0.72, 0.18);
      const outer = new THREE.ExtrudeGeometry(outerShape, {
        depth: 1.54,
        bevelEnabled: true,
        bevelThickness: 0.11,
        bevelSize: 0.08,
        bevelSegments: 8,
        curveSegments: 16,
      });
      outer.rotateX(-Math.PI / 2);
      outer.center();

      // Fill ~84% of inner flask height so there is a realistic air headspace under the shoulder
      const innerShape = createRoundedRectShape(0.96, 0.62, 0.14);
      const inner = new THREE.ExtrudeGeometry(innerShape, {
        depth: 1.24,
        bevelEnabled: true,
        bevelThickness: 0.075,
        bevelSize: 0.055,
        bevelSegments: 6,
        curveSegments: 12,
      });
      inner.rotateX(-Math.PI / 2);
      inner.center();

      const label = createRoundedRectPlaneGeometry(0.74, 0.94, 0.055);
      const meniscus = createMeniscusSurfaceGeometry(1.06, 0.72, 0.185);
      const foamRing = createRoundedRectRibbonGeometry(1.075, 0.735, 0.19, 0.058, 96);
      const baseRim = createBaseRimGeometry();
      const droplet = new THREE.SphereGeometry(1, 10, 8);

      return {
        glassGeo: outer,
        liquidGeo: inner,
        labelGeo: label,
        meniscusGeo: meniscus,
        foamRingGeo: foamRing,
        baseRimGeo: baseRim,
        dropletGeo: droplet,
      };
    }, []);

  const knurledCapMap = useMemo(() => createKnurledCapTexture(), []);
  const fresnelRimMat = useMemo(
    () => createFresnelRimMaterial({ color: '#f6fbff', rimPower: 2.75, opacity: 0.74 }),
    [],
  );

  const liquidUniforms = useMemo(
    () => ({
      uFlavor: { value: flavor === 'spanish' ? 0 : 1 },
    }),
    [],
  );

  const liquidMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: BOTTLE_LIQUID_VERTEX_SHADER,
        fragmentShader: BOTTLE_LIQUID_FRAGMENT_SHADER,
        uniforms: liquidUniforms,
      }),
    [liquidUniforms],
  );

  const meniscusMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: MENISCUS_VERTEX_SHADER,
        fragmentShader: MENISCUS_FRAGMENT_SHADER,
        uniforms: liquidUniforms,
        transparent: true,
      }),
    [liquidUniforms],
  );

  const foamRingMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FOAM_RING_VERTEX_SHADER,
        fragmentShader: FOAM_RING_FRAGMENT_SHADER,
        uniforms: liquidUniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [liquidUniforms],
  );

  const spanishTexture = useMemo(() => buildBottleLabelTexture('spanish'), []);
  const chocoTexture = useMemo(() => buildBottleLabelTexture('choco'), []);

  // Populate ~108 chilled condensation droplets across all faces (cleanly avoiding the front label)
  const dropletCount = 108;
  useEffect(() => {
    const mesh = dropletsRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    let placed = 0;
    let attempt = 0;

    while (placed < dropletCount && attempt < 700) {
      attempt++;
      const s1 = Math.sin(attempt * 17.13) * 43758.5453;
      const s2 = Math.sin(attempt * 53.71) * 43758.5453;
      const s3 = Math.sin(attempt * 89.29) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      // Concentrate chilled beads slightly more along the cold liquid body
      const y = -0.72 + r1 * 1.38;
      const face = attempt % 4;

      let px = 0;
      let pz = 0;
      let nx = 0;
      let nz = 0;

      if (face === 0) {
        // Front face (+Z), skip rounded paper label area with clean margin
        px = (r2 - 0.5) * 0.94;
        pz = 0.438;
        nz = 1;
        if (Math.abs(px) < 0.405 && y > -0.56 && y < 0.44) continue;
      } else if (face === 1) {
        // Back face (-Z)
        px = (r2 - 0.5) * 0.94;
        pz = -0.438;
        nz = -1;
      } else if (face === 2) {
        // Right face (+X)
        px = 0.609;
        pz = (r2 - 0.5) * 0.56;
        nx = 1;
      } else {
        // Left face (-X)
        px = -0.609;
        pz = (r2 - 0.5) * 0.56;
        nx = -1;
      }

      // Mix of crisp micro-mist beads and larger glistening teardrops
      const isTear = placed % 6 === 0;
      const dropScale = isTear ? 0.007 + r3 * 0.0055 : 0.0032 + r3 * 0.0046;
      dummy.position.set(px, y, pz);
      dummy.lookAt(px + nx, y, pz + nz);
      dummy.scale.set(
        dropScale,
        dropScale * (isTear ? 1.65 : 1.12),
        dropScale * 0.52,
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(placed, dummy.matrix);
      placed++;
    }

    mesh.count = placed;
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  // Full GPU disposal on unmount
  useEffect(() => {
    return () => {
      glassGeo.dispose();
      liquidGeo.dispose();
      labelGeo.dispose();
      meniscusGeo.dispose();
      foamRingGeo.dispose();
      baseRimGeo.dispose();
      dropletGeo.dispose();
      knurledCapMap.dispose();
      fresnelRimMat.dispose();
      liquidMat.dispose();
      meniscusMat.dispose();
      foamRingMat.dispose();
      spanishTexture.dispose();
      chocoTexture.dispose();
    };
  }, [
    glassGeo,
    liquidGeo,
    labelGeo,
    meniscusGeo,
    foamRingGeo,
    baseRimGeo,
    dropletGeo,
    knurledCapMap,
    fresnelRimMat,
    liquidMat,
    meniscusMat,
    foamRingMat,
    spanishTexture,
    chocoTexture,
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const group = groupRef.current;

    if (group) {
      if (!isDraggingRef.current) {
        // Apply rotational inertia when user releases drag
        const frameScale = dt * 60;
        dragAngleRef.current.y += velocityRef.current.y * frameScale;
        dragAngleRef.current.x = THREE.MathUtils.clamp(
          dragAngleRef.current.x + velocityRef.current.x * frameScale,
          -0.44,
          0.52,
        );

        const damping = Math.exp(-5.4 * dt);
        velocityRef.current.y *= damping;
        velocityRef.current.x *= damping;

        // Gently relax vertical tilt back to neutral viewing pitch
        dragAngleRef.current.x = THREE.MathUtils.damp(dragAngleRef.current.x, 0, 1.5, dt);
      }

      const idleSwayY =
        !reduceMotion && !isDraggingRef.current
          ? Math.sin(state.clock.elapsedTime * 0.62) * 0.14
          : 0;
      const pointerInspectY =
        !reduceMotion && !isDraggingRef.current ? state.pointer.x * 0.24 : 0;
      const pointerInspectX =
        !reduceMotion && !isDraggingRef.current ? -state.pointer.y * 0.12 : 0;

      const targetRotY = dragAngleRef.current.y + idleSwayY + pointerInspectY;
      const targetRotX = 0.08 + dragAngleRef.current.x + pointerInspectX;

      const dampRate = isDraggingRef.current ? 16 : 6;
      group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, dampRate, dt);
      group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, dampRate, dt);

      const targetPosY = reduceMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.15) * 0.032;
      group.position.y = THREE.MathUtils.damp(group.position.y, targetPosY, 5, dt);
    }

    const targetFlavor = flavor === 'spanish' ? 0 : 1;
    liquidUniforms.uFlavor.value = THREE.MathUtils.damp(
      liquidUniforms.uFlavor.value,
      targetFlavor,
      6,
      dt,
    );
  });

  return (
    <group ref={groupRef} rotation={[0.08, -0.22, -0.025]} scale={0.96}>
      {/* Realistic Marbled Coffee Liquid Core with Air Headspace Above */}
      <mesh geometry={liquidGeo} material={liquidMat} position={[0, -0.11, 0]} renderOrder={1} />

      {/* Concave Top Liquid Meniscus Surface inside Headspace */}
      <mesh geometry={meniscusGeo} material={meniscusMat} position={[0, 0.584, 0]} renderOrder={1} />

      {/* Subtle Clinging Milk-Foam Ring on Inner PET Wall */}
      <mesh geometry={foamRingGeo} material={foamRingMat} position={[0, 0.582, 0]} renderOrder={2} />

      {/* Crystal-Clear Rounded Square PET Flask */}
      <mesh geometry={glassGeo} renderOrder={2}>
        <meshPhysicalMaterial
          color="#ffffff"
          roughness={0.045}
          metalness={0.02}
          ior={1.49}
          clearcoat={1}
          clearcoatRoughness={0.025}
          envMapIntensity={2.5}
          transparent
          opacity={0.17}
          depthWrite={false}
        />
      </mesh>

      {/* Grazing Fresnel Edge Reflection on PET Flask */}
      <mesh geometry={glassGeo} material={fresnelRimMat} renderOrder={2} />

      {/* Subtle Embossed Clear PET Base Rim */}
      <mesh geometry={baseRimGeo} position={[0, -0.875, 0]} renderOrder={2}>
        <meshPhysicalMaterial
          color="#f7fbff"
          roughness={0.07}
          metalness={0.02}
          ior={1.49}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={2.6}
          transparent
          opacity={0.26}
          depthWrite={false}
        />
      </mesh>

      {/* Clear PET Bottle Neck & Collar Ring */}
      <mesh position={[0, 0.94, 0]} renderOrder={2}>
        <cylinderGeometry args={[0.21, 0.24, 0.24, 32]} />
        <meshPhysicalMaterial
          color="#ffffff"
          roughness={0.05}
          metalness={0.02}
          ior={1.49}
          clearcoat={1}
          clearcoatRoughness={0.03}
          envMapIntensity={2.5}
          transparent
          opacity={0.21}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.86, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={2}>
        <torusGeometry args={[0.242, 0.014, 12, 32]} />
        <meshPhysicalMaterial
          color="#ffffff"
          roughness={0.06}
          ior={1.49}
          clearcoat={1}
          envMapIntensity={2.5}
          transparent
          opacity={0.34}
          depthWrite={false}
        />
      </mesh>

      {/* Knurled Brushed Silver Aluminum Screw Cap & Tamper Ring */}
      <group position={[0, 1.12, 0]}>
        {/* Main Knurled Aluminum Skirt */}
        <mesh>
          <cylinderGeometry args={[0.232, 0.232, 0.19, 64, 1, true]} />
          <meshStandardMaterial
            color="#e6eaee"
            metalness={0.95}
            roughness={0.22}
            bumpMap={knurledCapMap}
            bumpScale={0.024}
            envMapIntensity={2.15}
          />
        </mesh>
        {/* Crisp Rolled Thread Highlight Beads on Cap Skirt */}
        <mesh position={[0, -0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.233, 0.0055, 10, 48]} />
          <meshStandardMaterial
            color="#f0f4f8"
            metalness={0.96}
            roughness={0.16}
            envMapIntensity={2.25}
          />
        </mesh>
        <mesh position={[0, -0.062, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.233, 0.0055, 10, 48]} />
          <meshStandardMaterial
            color="#e2e7ec"
            metalness={0.95}
            roughness={0.18}
            envMapIntensity={2.1}
          />
        </mesh>
        {/* Beveled Brushed Aluminum Cap Top */}
        <mesh position={[0, 0.096, 0]}>
          <cylinderGeometry args={[0.212, 0.232, 0.024, 64]} />
          <meshStandardMaterial
            color="#eef2f6"
            metalness={0.96}
            roughness={0.17}
            envMapIntensity={2.2}
          />
        </mesh>
        {/* Top Rim Specular Highlight Ring */}
        <mesh position={[0, 0.106, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.212, 0.004, 10, 48]} />
          <meshStandardMaterial
            color="#ffffff"
            metalness={0.98}
            roughness={0.12}
            envMapIntensity={2.4}
          />
        </mesh>
        {/* Subtle Shadow Gap Between Cap and Tamper Ring */}
        <mesh position={[0, -0.095, 0]}>
          <cylinderGeometry args={[0.224, 0.224, 0.012, 32]} />
          <meshStandardMaterial color="#6e767f" metalness={0.85} roughness={0.45} />
        </mesh>
        {/* Tamper-Evident Aluminum Break-Away Neck Ring */}
        <mesh position={[0, -0.112, 0]}>
          <cylinderGeometry args={[0.238, 0.238, 0.03, 64]} />
          <meshStandardMaterial
            color="#d8dfe6"
            metalness={0.93}
            roughness={0.24}
            envMapIntensity={1.95}
          />
        </mesh>
      </group>

      {/* Rounded-Corner Matte Paper Adhesive Label */}
      <mesh geometry={labelGeo} position={[0, -0.06, 0.436]} renderOrder={3}>
        <meshStandardMaterial
          map={flavor === 'spanish' ? spanishTexture : chocoTexture}
          roughness={0.62}
          metalness={0}
          transparent
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
        />
      </mesh>

      {/* Chilled Condensation Droplets */}
      <instancedMesh
        ref={dropletsRef}
        args={[dropletGeo, undefined, dropletCount]}
        renderOrder={4}
      >
        <meshPhysicalMaterial
          color="#ffffff"
          roughness={0.02}
          metalness={0}
          ior={1.333}
          clearcoat={1}
          clearcoatRoughness={0.015}
          envMapIntensity={3.2}
          transparent
          opacity={0.56}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
};
