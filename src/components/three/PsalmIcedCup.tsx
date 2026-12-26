import { FC, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { cupPose } from './cupScrollState';
import {
  createBrushedMetalTexture,
  createCupFrostRoughnessMap,
  createFresnelRimMaterial,
  createIceBumpTexture,
  createIceCubeGeometry,
  createTaperedStreamGeometry,
} from './coffeeProcedural';

interface PsalmIcedCupProps {
  mode?: 'scroll' | 'static';
  reduceMotion?: boolean;
}

const NOISE_GLSL = /* glsl */ `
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

    float nxy0 = mix(nx00, nx10, f.y);
    float nxy1 = mix(nx01, nx11, f.y);

    return mix(nxy0, nxy1, f.z);
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise3D(p);
      p = p * 2.04 + vec3(1.7, 9.2, 4.3);
      a *= 0.5;
    }
    return v;
  }

  float fbm2(vec3 p) {
    float v = 0.5 * noise3D(p);
    p = p * 2.04 + vec3(1.7, 9.2, 4.3);
    v += 0.25 * noise3D(p);
    return v;
  }
`;

const LIQUID_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vLocalPos = position;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const LIQUID_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uFlavor;
  uniform float uFill;

  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  ${NOISE_GLSL}

  vec3 srgbToLinear(vec3 c) {
    return pow(max(c, vec3(0.0)), vec3(2.2));
  }

  void main() {
    float wave = sin(vLocalPos.x * 9.0 + vLocalPos.z * 7.0 + uTime * 3.8) * 0.009 * step(0.06, uFill);
    float surface = uFill + wave;
    if (vUv.y > surface) discard;

    float h = clamp(vUv.y, 0.0, 1.0);
    vec3 p = vLocalPos * 3.2 + vec3(0.0, -uTime * 0.06, 0.0);
    vec3 warp = vec3(
      fbm2(p + vec3(1.2, 0.4, 2.3)),
      fbm2(p + vec3(5.1, 3.2, 1.1)),
      fbm2(p + vec3(2.8, 7.4, 4.9))
    );
    float marble = fbm3(p * 1.35 + warp * 1.65);
    float fineCloud = fbm2(p * 3.6 - warp * 1.1);

    // 0: Love Psalm Signature Latte (condensed milk pool -> caramel iced latte -> espresso crema)
    vec3 latteCol = vec3(0.0);
    if (uFlavor < 0.999) {
      vec3 latteBot = srgbToLinear(vec3(0.941, 0.871, 0.753)); // #f0dec0
      vec3 latteMid = srgbToLinear(vec3(0.635, 0.424, 0.239)); // #a26c3d
      vec3 latteTop = srgbToLinear(vec3(0.255, 0.125, 0.059)); // #41200f
      float latteBand = clamp(h + (marble - 0.5) * 0.42 + (fineCloud - 0.5) * 0.16, 0.0, 1.0);
      latteCol = mix(
        mix(latteBot, latteMid, smoothstep(0.06, 0.46, latteBand)),
        latteTop,
        smoothstep(0.56, 0.96, latteBand)
      );
    }

    // 1: Time Strawberry Matcha (ruby compote + pulp specks -> oat milk -> ceremonial matcha)
    vec3 matchaCol = vec3(0.0);
    if (uFlavor > 0.001 && uFlavor < 1.999) {
      vec3 berryBase = srgbToLinear(vec3(0.690, 0.106, 0.157)); // #b01b28
      vec3 berryPulp = srgbToLinear(vec3(0.431, 0.047, 0.082)); // #6e0c15
      vec3 oatMilk = srgbToLinear(vec3(0.949, 0.914, 0.847));   // #f2e9d8
      vec3 matchaDeep = srgbToLinear(vec3(0.271, 0.478, 0.180)); // #457a2e
      vec3 matchaBright = srgbToLinear(vec3(0.384, 0.600, 0.251)); // #629940

      float pulpMask = smoothstep(0.64, 0.78, fbm2(vLocalPos * 11.5 + vec3(2.1)));
      vec3 strawberryCol = mix(berryBase, berryPulp, pulpMask * 0.85);
      float berryTendril = clamp(h + (marble - 0.5) * 0.36, 0.0, 1.0);
      float matchaSwirl = clamp(h + (fineCloud - 0.5) * 0.32 + (marble - 0.5) * 0.25, 0.0, 1.0);
      vec3 matchaLayer = mix(matchaDeep, matchaBright, smoothstep(0.35, 0.75, fineCloud));
      matchaCol = mix(
        mix(strawberryCol, oatMilk, smoothstep(0.14, 0.44, berryTendril)),
        matchaLayer,
        smoothstep(0.56, 0.86, matchaSwirl)
      );
    }

    // 2: Patience Mocha Latte (Belgian chocolate drizzle streaks -> velvety mocha -> cocoa foam)
    vec3 mochaCol = vec3(0.0);
    if (uFlavor > 1.001) {
      vec3 chocoStreak = srgbToLinear(vec3(0.118, 0.055, 0.031)); // #1e0e08
      vec3 mochaBot = srgbToLinear(vec3(0.369, 0.216, 0.133));    // #5e3722
      vec3 mochaMid = srgbToLinear(vec3(0.608, 0.424, 0.282));    // #9b6c48
      vec3 mochaTop = srgbToLinear(vec3(0.780, 0.620, 0.471));    // #c79e78

      float streakCoord = atan(vLocalPos.z, vLocalPos.x) * 3.8 + sin(vLocalPos.y * 4.5 + marble * 4.0) * 0.7;
      float streakNoise = fbm2(vec3(streakCoord, vLocalPos.y * 0.9, 1.4));
      float drizzleMask = smoothstep(0.60, 0.76, streakNoise) * (1.0 - smoothstep(0.65, 0.98, h));
      float mochaBand = clamp(h + (marble - 0.5) * 0.34, 0.0, 1.0);
      vec3 mochaBase = mix(
        mix(mochaBot, mochaMid, smoothstep(0.12, 0.54, mochaBand)),
        mochaTop,
        smoothstep(0.62, 0.95, mochaBand)
      );
      mochaCol = mix(mochaBase, chocoStreak, drizzleMask * 0.82);
    }

    float t1 = clamp(uFlavor, 0.0, 1.0);
    float t2 = clamp(uFlavor - 1.0, 0.0, 1.0);
    vec3 baseColor = mix(mix(latteCol, matchaCol, t1), mochaCol, t2);

    // Physically inspired key, cool rim, warm subsurface scatter, and wet highlight
    vec3 N = normalize(vNormalView);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(vViewDir);
    vec3 Lkey = normalize(vec3(0.55, 0.72, 0.65));
    vec3 Lrim = normalize(vec3(-0.7, 0.35, -0.6));

    float diff = max(dot(N, Lkey), 0.0);
    float rimDiff = max(dot(N, Lrim), 0.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);
    vec3 H = normalize(Lkey + V);
    float spec = pow(max(dot(N, H), 0.0), 42.0);

    vec3 keyLight = vec3(1.0, 0.96, 0.90) * (0.42 + 0.68 * diff);
    vec3 rimLight = vec3(0.84, 0.93, 0.90) * (0.28 * rimDiff);
    vec3 sss = baseColor * vec3(1.35, 1.08, 0.82) * fresnel * 0.42;

    vec3 finalColor = baseColor * (keyLight + rimLight) + sss + vec3(0.14, 0.12, 0.10) * spec;

    gl_FragColor = vec4(finalColor, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const MENISCUS_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vLocalPos = position;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const MENISCUS_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uFlavor;
  uniform float uPour;

  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  ${NOISE_GLSL}

  vec3 srgbToLinear(vec3 c) {
    return pow(max(c, vec3(0.0)), vec3(2.2));
  }

  void main() {
    vec2 p = vLocalPos.xy;
    float r = length(p) / 0.62;

    float swirlAngle = atan(p.y, p.x) + r * 3.5 + uTime * 0.12;
    float foamNoise = fbm3(vec3(p * 6.5, uTime * 0.08));
    float microBubble = fbm3(vec3(p * 24.0, 2.7));
    float swirlVein = 0.5 + 0.5 * sin(swirlAngle * 3.0 + foamNoise * 5.5);

    // Outer lacy crema/foam ring + inner espresso/tea swirl
    float rimFoam = smoothstep(0.45, 0.96, r + (foamNoise - 0.5) * 0.35);
    float bubbleSpeck = smoothstep(0.58, 0.80, microBubble) * (0.4 + 0.6 * rimFoam);

    // Flavor palettes
    vec3 latteDark = srgbToLinear(vec3(0.28, 0.15, 0.08));
    vec3 latteCrema = srgbToLinear(vec3(0.87, 0.74, 0.58));
    vec3 latteCol = mix(latteDark, latteCrema, clamp(rimFoam * 0.85 + swirlVein * 0.32 + bubbleSpeck * 0.25, 0.0, 1.0));

    vec3 matchaDark = srgbToLinear(vec3(0.23, 0.43, 0.16));
    vec3 matchaFoam = srgbToLinear(vec3(0.56, 0.76, 0.44));
    vec3 matchaCol = mix(matchaDark, matchaFoam, clamp(rimFoam * 0.7 + swirlVein * 0.45 + bubbleSpeck * 0.3, 0.0, 1.0));

    vec3 mochaDark = srgbToLinear(vec3(0.21, 0.11, 0.07));
    vec3 mochaFoam = srgbToLinear(vec3(0.76, 0.59, 0.44));
    vec3 mochaCol = mix(mochaDark, mochaFoam, clamp(rimFoam * 0.78 + swirlVein * 0.35 + bubbleSpeck * 0.25, 0.0, 1.0));

    float t1 = clamp(uFlavor, 0.0, 1.0);
    float t2 = clamp(uFlavor - 1.0, 0.0, 1.0);
    vec3 baseColor = mix(mix(latteCol, matchaCol, t1), mochaCol, t2);

    // Concentric expanding pour ripples radiating from pour impact point (0.02, 0.0)
    float pourDist = length(p - vec2(0.02, 0.0));
    float rippleWave = sin(pourDist * 38.0 - uTime * 14.0) * exp(-pourDist * 3.2) * uPour;
    vec3 N = normalize(vNormalView + vec3(rippleWave * 0.25, rippleWave * 0.25, 0.0));
    vec3 V = normalize(vViewDir);
    vec3 Lkey = normalize(vec3(0.45, 0.82, 0.55));
    vec3 H = normalize(Lkey + V);

    float diff = 0.65 + 0.45 * max(dot(N, Lkey), 0.0);
    float glossMask = 1.0 - rimFoam * 0.65;
    float spec = pow(max(dot(N, H), 0.0), 48.0) * glossMask;

    vec3 finalColor = baseColor * diff + vec3(0.24, 0.21, 0.17) * spec + vec3(0.08, 0.06, 0.04) * max(rippleWave, 0.0);

    gl_FragColor = vec4(finalColor, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const CHILLED_MIST_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vLocalPos = position;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const CHILLED_MIST_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uMistStrength;

  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  ${NOISE_GLSL}

  void main() {
    if (uMistStrength <= 0.005) discard;

    // Soft vertical fade at rim base and upper dissipation
    float vFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
    // Edge-softening so cylinder silhouette never reads as a hard plane
    float facing = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 1.35);

    vec3 p = vec3(
      vLocalPos.x * 2.8 + sin(vUv.y * 4.2 - uTime * 0.45) * 0.25,
      vUv.y * 2.4 - uTime * 0.26,
      vLocalPos.z * 2.8 + cos(vUv.y * 3.6 - uTime * 0.38) * 0.25
    );
    float n1 = fbm3(p);
    float n2 = fbm3(p * 1.9 + vec3(3.1, -uTime * 0.18, 1.7));
    float wisp = smoothstep(0.36, 0.78, n1 * 0.65 + n2 * 0.35);

    float alpha = wisp * vFade * facing * uMistStrength * 0.22;
    if (alpha < 0.004) discard;

    vec3 mistColor = vec3(0.92, 0.96, 0.99);
    gl_FragColor = vec4(mistColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// 11 organically nested melting ice cubes within the tapered upper cup radius (r <= 0.46)
const ICE_OFFSETS: Array<{ pos: [number, number, number]; rot: [number, number, number]; size: number }> = [
  { pos: [-0.18, 0.63, 0.12], rot: [0.42, 0.65, 0.22], size: 0.22 },
  { pos: [0.20, 0.65, -0.10], rot: [0.24, 1.12, 0.52], size: 0.24 },
  { pos: [0.02, 0.59, 0.22], rot: [0.78, 0.24, 0.44], size: 0.21 },
  { pos: [-0.21, 0.54, -0.16], rot: [0.54, 0.92, 0.71], size: 0.20 },
  { pos: [0.16, 0.56, 0.19], rot: [0.32, 0.44, 0.88], size: 0.21 },
  { pos: [0.0, 0.68, -0.03], rot: [0.62, 0.52, 0.14], size: 0.23 },
  { pos: [-0.04, 0.61, -0.25], rot: [0.35, 1.45, 0.28], size: 0.19 },
  { pos: [0.25, 0.48, 0.02], rot: [0.91, 0.36, 0.62], size: 0.19 },
  { pos: [-0.26, 0.43, 0.04], rot: [0.28, 0.74, 1.05], size: 0.18 },
  { pos: [0.06, 0.39, -0.14], rot: [0.68, 1.18, 0.38], size: 0.20 },
  { pos: [-0.09, 0.35, 0.14], rot: [0.48, 0.18, 0.76], size: 0.17 },
];

const LATTE_BOTTOM = new THREE.Color('#f0dec0');
const MATCHA_BOTTOM = new THREE.Color('#b01b28');
const MOCHA_BOTTOM = new THREE.Color('#5e3722');

const LATTE_STREAM = new THREE.Color('#784623');
const MATCHA_STREAM = new THREE.Color('#477c32');
const MOCHA_STREAM = new THREE.Color('#3b1e12');

// Submerged ice absorption tints (blend from dry chilled frost into active drink flavor)
const ICE_DRY_CORE = new THREE.Color('#eef4f7');
const ICE_DRY_OUTER = new THREE.Color('#f3f8fb');
const ICE_LATTE_CORE = new THREE.Color('#e6c99e');
const ICE_LATTE_OUTER = new THREE.Color('#f2dec0');
const ICE_MATCHA_CORE = new THREE.Color('#c7dfb9');
const ICE_MATCHA_OUTER = new THREE.Color('#e0f0d8');
const ICE_MOCHA_CORE = new THREE.Color('#c7ab95');
const ICE_MOCHA_OUTER = new THREE.Color('#dfcab8');

// Wet capillary meniscus ring colors along inner PET wall
const CAPILLARY_LATTE = new THREE.Color('#c89968');
const CAPILLARY_MATCHA = new THREE.Color('#86b36a');
const CAPILLARY_MOCHA = new THREE.Color('#a47958');

export const PsalmIcedCup: FC<PsalmIcedCupProps> = ({
  mode = 'scroll',
  reduceMotion = false,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const shakerRigRef = useRef<THREE.Group>(null);
  const shakerMeshGroupRef = useRef<THREE.Group>(null);
  const streamMeshRef = useRef<THREE.Mesh>(null);
  const streamMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const meniscusRef = useRef<THREE.Mesh>(null);
  const capillaryRingRef = useRef<THREE.Mesh>(null);
  const capillaryMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const bottomDiscRef = useRef<THREE.Mesh>(null);
  const bottomDiscMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const iceGroupRef = useRef<THREE.Group>(null);
  const iceCoreRef = useRef<THREE.InstancedMesh>(null);
  const iceOuterRef = useRef<THREE.InstancedMesh>(null);
  const iceCoreMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const iceOuterMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const dropletsRef = useRef<THREE.InstancedMesh>(null);

  // High-detail PET cold cup profile with recessed punt, subtle grip step, and rolled lip
  const cupGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.90),
      new THREE.Vector2(0.42, -0.90),
      new THREE.Vector2(0.46, -0.945),
      new THREE.Vector2(0.495, -0.945),
      new THREE.Vector2(0.51, -0.89),
      new THREE.Vector2(0.655, 0.58),
      new THREE.Vector2(0.668, 0.62),
      new THREE.Vector2(0.69, 0.87),
      new THREE.Vector2(0.732, 0.905),
      new THREE.Vector2(0.732, 0.95),
      new THREE.Vector2(0.684, 0.95),
      new THREE.Vector2(0.665, 0.87),
      new THREE.Vector2(0.642, 0.62),
      new THREE.Vector2(0.630, 0.58),
      new THREE.Vector2(0.482, -0.89),
      new THREE.Vector2(0.0, -0.89),
    ];
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  const decalGeometry = useMemo(() => {
    return new THREE.CylinderGeometry(
      0.617,
      0.543,
      0.7,
      64,
      1,
      true,
      -Math.PI * 0.25,
      Math.PI * 0.5,
    );
  }, []);

  // Hollow reusable straw (outer 0.044, inner 0.036)
  const strawGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.036, -0.78),
      new THREE.Vector2(0.044, -0.78),
      new THREE.Vector2(0.044, 0.78),
      new THREE.Vector2(0.041, 0.79),
      new THREE.Vector2(0.036, 0.78),
      new THREE.Vector2(0.036, -0.78),
    ];
    return new THREE.LatheGeometry(pts, 24);
  }, []);

  // Cobbler Barista Shaker profile (48-segment stainless steel lathe with machined shoulder lip)
  const shakerBodyGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.58),
      new THREE.Vector2(0.24, -0.58),
      new THREE.Vector2(0.275, -0.54),
      new THREE.Vector2(0.36, 0.22),
      new THREE.Vector2(0.366, 0.245),
      new THREE.Vector2(0.356, 0.265),
      new THREE.Vector2(0.32, 0.40),
      new THREE.Vector2(0.16, 0.52),
      new THREE.Vector2(0.142, 0.62),
      new THREE.Vector2(0.082, 0.64),
      new THREE.Vector2(0.082, 0.56),
      new THREE.Vector2(0.0, 0.56),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  const streamGeometry = useMemo(() => createTaperedStreamGeometry(), []);
  const iceGeometry = useMemo(() => createIceCubeGeometry(), []);
  const capillaryRingGeometry = useMemo(
    () => new THREE.TorusGeometry(0.618, 0.013, 14, 64),
    [],
  );
  const mistGeometry = useMemo(
    () => new THREE.CylinderGeometry(0.68, 0.56, 0.62, 36, 1, true),
    [],
  );
  const iceBumpMap = useMemo(() => createIceBumpTexture(), []);
  const frostRoughnessMap = useMemo(() => createCupFrostRoughnessMap(), []);
  const brushedMetalMap = useMemo(() => createBrushedMetalTexture(), []);
  const fresnelRimMat = useMemo(
    () => createFresnelRimMaterial({ color: '#f4f9ff', rimPower: 3.1, opacity: 0.72 }),
    [],
  );
  const rimAccentMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        roughness: 0.025,
        metalness: 0.02,
        ior: 1.49,
        reflectivity: 1,
        clearcoat: 1,
        clearcoatRoughness: 0.015,
        envMapIntensity: 3.4,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    [],
  );

  const liquidUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFlavor: { value: 0 },
      uFill: { value: 1 },
    }),
    [],
  );

  const meniscusUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFlavor: { value: 0 },
      uPour: { value: 0 },
    }),
    [],
  );

  const mistUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMistStrength: { value: 0.85 },
    }),
    [],
  );

  const decalTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;

    if (ctx) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ctx.clearRect(0, 0, 512, 512);

        // Crisp circular emblem
        ctx.save();
        ctx.beginPath();
        ctx.arc(256, 256, 206, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, 50, 50, 412, 412);
        ctx.restore();

        // Fine satin-gold edge ring
        ctx.beginPath();
        ctx.arc(256, 256, 207, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(212, 175, 98, 0.78)';
        ctx.lineWidth = 3;
        ctx.stroke();

        texture.needsUpdate = true;
      };
      img.src = '/logo.png';
    }

    return texture;
  }, []);

  // Populate inner cloudy core & outer clear melting ice cubes
  useEffect(() => {
    const core = iceCoreRef.current;
    const outer = iceOuterRef.current;
    if (!core || !outer) return;

    const dummy = new THREE.Object3D();
    ICE_OFFSETS.forEach((ice, idx) => {
      dummy.position.set(ice.pos[0], ice.pos[1], ice.pos[2]);
      dummy.rotation.set(ice.rot[0], ice.rot[1], ice.rot[2]);
      dummy.scale.set(ice.size, ice.size * 0.92, ice.size);
      dummy.updateMatrix();
      outer.setMatrixAt(idx, dummy.matrix);

      dummy.scale.set(ice.size * 0.56, ice.size * 0.52, ice.size * 0.56);
      dummy.updateMatrix();
      core.setMatrixAt(idx, dummy.matrix);
    });
    outer.instanceMatrix.needsUpdate = true;
    core.instanceMatrix.needsUpdate = true;
  }, []);

  // Populate ~170 glistening condensation droplets across cold zone (skipping front logo badge)
  const dropletCount = 170;
  useEffect(() => {
    const mesh = dropletsRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    let placed = 0;
    let attempt = 0;

    while (placed < dropletCount && attempt < 600) {
      attempt++;
      const seed1 = Math.sin(attempt * 12.9898) * 43758.5453;
      const seed2 = Math.sin(attempt * 78.233) * 43758.5453;
      const seed3 = Math.sin(attempt * 39.425) * 43758.5453;
      const r1 = seed1 - Math.floor(seed1);
      const r2 = seed2 - Math.floor(seed2);
      const r3 = seed3 - Math.floor(seed3);

      const y = -0.8 + r1 * 1.38;
      // Angle around Y where 0 is +Z (front face)
      const angle = (r2 - 0.5) * Math.PI * 2;

      // Skip immediate front logo badge area so emblem stays razor-sharp
      if (Math.abs(angle) < 0.48 && y > -0.38 && y < 0.32) {
        continue;
      }

      const t = (y + 0.89) / 1.47;
      const wallRadius = THREE.MathUtils.lerp(0.506, 0.658, THREE.MathUtils.clamp(t, 0, 1));

      let dropScale = 0.0042 + r3 * 0.0048;
      let elongY = 1.1;
      if (placed % 7 === 0) {
        // Medium hemispherical bead
        dropScale = 0.009 + r3 * 0.005;
        elongY = 1.2;
      } else if (placed % 19 === 0) {
        // Gravity-elongated teardrop bead
        dropScale = 0.0085 + r3 * 0.004;
        elongY = 1.65;
      }

      dummy.position.set(
        Math.sin(angle) * wallRadius,
        y,
        Math.cos(angle) * wallRadius,
      );
      dummy.lookAt(
        Math.sin(angle) * (wallRadius + 1),
        y,
        Math.cos(angle) * (wallRadius + 1),
      );
      dummy.scale.set(dropScale, dropScale * elongY, dropScale * 0.58);
      dummy.updateMatrix();
      mesh.setMatrixAt(placed, dummy.matrix);
      placed++;
    }

    mesh.count = placed;
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      cupGeometry.dispose();
      decalGeometry.dispose();
      strawGeometry.dispose();
      shakerBodyGeometry.dispose();
      streamGeometry.dispose();
      iceGeometry.dispose();
      capillaryRingGeometry.dispose();
      mistGeometry.dispose();
      iceBumpMap.dispose();
      frostRoughnessMap.dispose();
      brushedMetalMap.dispose();
      fresnelRimMat.dispose();
      rimAccentMaterial.dispose();
      decalTexture.dispose();
    };
  }, [
    cupGeometry,
    decalGeometry,
    strawGeometry,
    shakerBodyGeometry,
    streamGeometry,
    iceGeometry,
    capillaryRingGeometry,
    mistGeometry,
    iceBumpMap,
    frostRoughnessMap,
    brushedMetalMap,
    fresnelRimMat,
    rimAccentMaterial,
    decalTexture,
  ]);

  const scratchColor = useMemo(() => new THREE.Color(), []);
  const scratchColor2 = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const group = rootRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const elapsed = reduceMotion ? 0 : state.clock.elapsedTime;
    liquidUniforms.uTime.value = elapsed;
    meniscusUniforms.uTime.value = elapsed;
    mistUniforms.uTime.value = elapsed;

    if (mode === 'static') {
      liquidUniforms.uFlavor.value = 0;
      liquidUniforms.uFill.value = 1;
      meniscusUniforms.uFlavor.value = 0;
      meniscusUniforms.uPour.value = 0;
      mistUniforms.uMistStrength.value = 0.85;
      if (iceCoreMatRef.current) {
        iceCoreMatRef.current.color.copy(ICE_DRY_CORE).lerp(ICE_LATTE_CORE, 0.82);
      }
      if (iceOuterMatRef.current) {
        iceOuterMatRef.current.color.copy(ICE_DRY_OUTER).lerp(ICE_LATTE_OUTER, 0.76);
      }
      if (capillaryMatRef.current) {
        capillaryMatRef.current.color.copy(CAPILLARY_LATTE);
      }
      if (!reduceMotion) {
        group.rotation.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.35 - 0.25;
        group.position.y = Math.sin(state.clock.elapsedTime * 1.1) * 0.05;
      }
      return;
    }

    const pointerX = reduceMotion ? 0 : state.pointer.x * 0.12;
    const pointerY = reduceMotion ? 0 : state.pointer.y * 0.07;
    const floatY = reduceMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.35) * 0.03;

    group.position.x = THREE.MathUtils.damp(group.position.x, cupPose.x, 14, dt);
    group.position.y = THREE.MathUtils.damp(group.position.y, cupPose.y + floatY, 14, dt);
    group.position.z = THREE.MathUtils.damp(group.position.z, cupPose.z, 14, dt);

    group.rotation.x = THREE.MathUtils.damp(
      group.rotation.x,
      cupPose.rotX - pointerY,
      14,
      dt,
    );
    group.rotation.y = THREE.MathUtils.damp(
      group.rotation.y,
      cupPose.rotY + pointerX,
      14,
      dt,
    );
    group.rotation.z = THREE.MathUtils.damp(group.rotation.z, cupPose.rotZ, 14, dt);

    if (cupPose.visibility <= 0.02) {
      group.scale.setScalar(0.0001);
      group.visible = false;
      if (shakerRigRef.current) shakerRigRef.current.visible = false;
      return;
    }

    const targetScale = cupPose.scale * cupPose.visibility;
    const nextScale = THREE.MathUtils.damp(group.scale.x, targetScale, 14, dt);
    group.scale.setScalar(Math.max(0.0001, nextScale));
    group.visible = nextScale > 0.02;

    const currentFlavor = THREE.MathUtils.damp(
      liquidUniforms.uFlavor.value,
      cupPose.flavor,
      12,
      dt,
    );
    liquidUniforms.uFlavor.value = currentFlavor;
    meniscusUniforms.uFlavor.value = currentFlavor;
    meniscusUniforms.uPour.value = cupPose.pourStream;

    const currentFill = THREE.MathUtils.damp(
      liquidUniforms.uFill.value,
      cupPose.fill,
      14,
      dt,
    );
    liquidUniforms.uFill.value = currentFill;

    const f1 = THREE.MathUtils.clamp(currentFlavor, 0, 1);
    const f2 = THREE.MathUtils.clamp(currentFlavor - 1, 0, 1);

    // Top meniscus tracks rising liquid surface & tapered cup wall
    const meniscusY = THREE.MathUtils.lerp(-0.85, 0.69, currentFill);
    const radiusRatio = THREE.MathUtils.lerp(0.744, 1.0, currentFill);

    if (meniscusRef.current) {
      meniscusRef.current.visible = currentFill >= 0.05;
      meniscusRef.current.position.y = meniscusY;
      meniscusRef.current.scale.set(radiusRatio, radiusRatio, 1);
    }

    // Wet capillary meniscus ring hugs the inner PET wall right at the liquid surface
    if (capillaryRingRef.current && capillaryMatRef.current) {
      capillaryRingRef.current.visible = currentFill >= 0.05;
      capillaryRingRef.current.position.y = meniscusY + 0.008;
      capillaryRingRef.current.scale.set(radiusRatio, radiusRatio, 1.55);
      scratchColor.copy(CAPILLARY_LATTE).lerp(CAPILLARY_MATCHA, f1).lerp(CAPILLARY_MOCHA, f2);
      capillaryMatRef.current.color.copy(scratchColor);
    }

    // Chilled vapor wisps scale smoothly with fill and soften during active pour
    const fillMist = THREE.MathUtils.smoothstep(currentFill, 0.25, 0.9);
    const targetMist = fillMist * (1.0 - cupPose.pourStream * 0.65);
    mistUniforms.uMistStrength.value = THREE.MathUtils.damp(
      mistUniforms.uMistStrength.value,
      targetMist,
      8,
      dt,
    );

    // Opaque bottom disc closes liquid cylinder base
    if (bottomDiscRef.current && bottomDiscMatRef.current) {
      bottomDiscRef.current.visible = currentFill >= 0.05;
      scratchColor.copy(LATTE_BOTTOM).lerp(MATCHA_BOTTOM, f1).lerp(MOCHA_BOTTOM, f2);
      bottomDiscMatRef.current.color.copy(scratchColor);
    }

    // Ice cubes settle low when empty, float up with rising liquid, and absorb active flavor tint
    if (iceGroupRef.current) {
      const floatOffset = THREE.MathUtils.lerp(-0.68, 0, currentFill);
      const bob = reduceMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.4) * 0.012;
      iceGroupRef.current.position.y = floatOffset + bob;
    }

    const submergeBlend = THREE.MathUtils.smoothstep(currentFill, 0.15, 0.85);
    if (iceCoreMatRef.current) {
      scratchColor.copy(ICE_LATTE_CORE).lerp(ICE_MATCHA_CORE, f1).lerp(ICE_MOCHA_CORE, f2);
      scratchColor2.copy(ICE_DRY_CORE).lerp(scratchColor, submergeBlend * 0.85);
      iceCoreMatRef.current.color.copy(scratchColor2);
    }
    if (iceOuterMatRef.current) {
      scratchColor.copy(ICE_LATTE_OUTER).lerp(ICE_MATCHA_OUTER, f1).lerp(ICE_MOCHA_OUTER, f2);
      scratchColor2.copy(ICE_DRY_OUTER).lerp(scratchColor, submergeBlend * 0.78);
      iceOuterMatRef.current.color.copy(scratchColor2);
    }

    // Sync sibling shaker rig with cup position/scale (without inheriting cup's Y spin)
    if (shakerRigRef.current) {
      shakerRigRef.current.position.copy(group.position);
      shakerRigRef.current.scale.copy(group.scale);
      shakerRigRef.current.visible = group.visible;
    }

    if (shakerMeshGroupRef.current) {
      const sp = cupPose.shakerProgress;
      shakerMeshGroupRef.current.visible = sp > 0.02;
      if (sp > 0.02) {
        const px = THREE.MathUtils.lerp(1.65, 0.78, sp);
        const py = THREE.MathUtils.lerp(2.2, 1.56, sp);
        const pz = THREE.MathUtils.lerp(0.08, 0.02, sp);
        const pourJitter =
          !reduceMotion && cupPose.pourStream > 0.5
            ? Math.sin(state.clock.elapsedTime * 24) * 0.014
            : 0;
        shakerMeshGroupRef.current.position.set(px, py + pourJitter, pz);
        shakerMeshGroupRef.current.rotation.set(
          0.04,
          0,
          THREE.MathUtils.lerp(0.2, 1.92, sp),
        );
      }
    }

    if (streamMeshRef.current && streamMatRef.current) {
      const st = cupPose.pourStream;
      streamMeshRef.current.visible = st > 0.02;
      if (st > 0.02) {
        const shimmer = reduceMotion ? 1 : 1 + Math.sin(state.clock.elapsedTime * 28) * 0.04;
        streamMeshRef.current.scale.set(st * shimmer, 1, st * shimmer);
        scratchColor.copy(LATTE_STREAM).lerp(MATCHA_STREAM, f1).lerp(MOCHA_STREAM, f2);
        streamMatRef.current.color.copy(scratchColor);
        streamMatRef.current.opacity = 0.94 * st;
      }
    }
  });

  return (
    <>
      <group
        ref={rootRef}
        position={mode === 'static' ? [0, 0, 0] : [cupPose.x, cupPose.y, cupPose.z]}
        rotation={mode === 'static' ? [0.1, -0.25, -0.06] : [cupPose.rotX, cupPose.rotY, cupPose.rotZ]}
        scale={mode === 'static' ? 0.95 : cupPose.scale}
      >
        {/* Opaque Marbled Layered Coffee Liquid Body */}
        <mesh position={[0, -0.08, 0]} renderOrder={1}>
          <cylinderGeometry args={[0.624, 0.462, 1.54, 64, 16, true]} />
          <shaderMaterial
            vertexShader={LIQUID_VERTEX_SHADER}
            fragmentShader={LIQUID_FRAGMENT_SHADER}
            uniforms={liquidUniforms}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Liquid Bottom Seal Disc */}
        <mesh
          ref={bottomDiscRef}
          position={[0, -0.848, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          renderOrder={1}
        >
          <circleGeometry args={[0.46, 48]} />
          <meshStandardMaterial ref={bottomDiscMatRef} color="#f0dec0" roughness={0.35} />
        </mesh>

        {/* Lacy Crema / Foam Meniscus with Pour Ripples */}
        <mesh
          ref={meniscusRef}
          position={[0, 0.69, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          renderOrder={1}
        >
          <circleGeometry args={[0.62, 48]} />
          <shaderMaterial
            vertexShader={MENISCUS_VERTEX_SHADER}
            fragmentShader={MENISCUS_FRAGMENT_SHADER}
            uniforms={meniscusUniforms}
          />
        </mesh>

        {/* Delicate Wet Capillary Meniscus Ring Hugging Inner PET Wall */}
        <mesh
          ref={capillaryRingRef}
          geometry={capillaryRingGeometry}
          position={[0, 0.698, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[1, 1, 1.55]}
          renderOrder={3}
        >
          <meshStandardMaterial
            ref={capillaryMatRef}
            color="#c89968"
            roughness={0.14}
            metalness={0.02}
            envMapIntensity={1.6}
            transparent
            opacity={0.78}
            depthWrite={false}
          />
        </mesh>

        {/* Translucent Sculpted Melting Ice Cubes (Submerged Flavor-Tinted Core + Wet Shell) */}
        <group ref={iceGroupRef}>
          <instancedMesh
            ref={iceCoreRef}
            args={[iceGeometry, undefined, ICE_OFFSETS.length]}
            renderOrder={2}
          >
            <meshStandardMaterial
              ref={iceCoreMatRef}
              color="#e6c99e"
              roughness={0.52}
              metalness={0}
              transparent
              opacity={0.46}
              depthWrite={false}
            />
          </instancedMesh>

          <instancedMesh
            ref={iceOuterRef}
            args={[iceGeometry, undefined, ICE_OFFSETS.length]}
            renderOrder={3}
          >
            <meshPhysicalMaterial
              ref={iceOuterMatRef}
              color="#f2dec0"
              roughness={0.06}
              metalness={0}
              ior={1.31}
              clearcoat={1}
              clearcoatRoughness={0.02}
              bumpMap={iceBumpMap}
              bumpScale={0.015}
              envMapIntensity={2.9}
              transparent
              opacity={0.48}
              depthWrite={false}
            />
          </instancedMesh>
        </group>

        {/* Crystal-Clear PET Cold Cup Shell with Chilled Mist & Drip Tracks */}
        <mesh geometry={cupGeometry} renderOrder={4}>
          <meshPhysicalMaterial
            color="#ffffff"
            roughness={1}
            roughnessMap={frostRoughnessMap}
            metalness={0.02}
            ior={1.49}
            reflectivity={0.95}
            clearcoat={1}
            clearcoatRoughness={0.04}
            envMapIntensity={2.4}
            transparent
            opacity={0.18}
            depthWrite={false}
          />
        </mesh>

        {/* Grazing Fresnel Plastic Edge Reflection */}
        <mesh geometry={cupGeometry} material={fresnelRimMat} renderOrder={4} />

        {/* Thick Rolled Drinking Lip, Specular Catchlight Rim & Base Foot Ring */}
        <mesh
          position={[0, 0.925, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={rimAccentMaterial}
          renderOrder={4}
        >
          <torusGeometry args={[0.708, 0.026, 16, 64]} />
        </mesh>
        <mesh position={[0, 0.946, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={5}>
          <torusGeometry args={[0.712, 0.0085, 12, 64]} />
          <meshPhysicalMaterial
            color="#fffdf8"
            roughness={0.01}
            metalness={0.04}
            ior={1.52}
            reflectivity={1}
            clearcoat={1}
            clearcoatRoughness={0.01}
            envMapIntensity={4.2}
            transparent
            opacity={0.55}
            depthWrite={false}
          />
        </mesh>
        <mesh
          position={[0, -0.925, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={rimAccentMaterial}
          renderOrder={4}
        >
          <torusGeometry args={[0.475, 0.022, 14, 48]} />
        </mesh>

        {/* Crisp Laminated Psalm 23:5 Front Decal */}
        <mesh geometry={decalGeometry} position={[0, -0.04, 0]} renderOrder={5}>
          <meshStandardMaterial
            map={decalTexture}
            transparent
            roughness={0.22}
            metalness={0.05}
            envMapIntensity={1.4}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-2}
          />
        </mesh>

        {/* Glistening Condensation Droplets with Jewel-Like Specular Catchlights */}
        <instancedMesh ref={dropletsRef} args={[undefined, undefined, dropletCount]} renderOrder={6}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshPhysicalMaterial
            color="#ffffff"
            roughness={0.015}
            metalness={0}
            ior={1.333}
            reflectivity={1}
            specularIntensity={1}
            clearcoat={1}
            clearcoatRoughness={0.01}
            envMapIntensity={3.8}
            transparent
            opacity={0.64}
            depthWrite={false}
          />
        </instancedMesh>

        {/* Subtle Chilled Mist / Vapor Wisps Rising Softly Near the Rim */}
        <mesh geometry={mistGeometry} position={[0, 1.04, 0]} renderOrder={7}>
          <shaderMaterial
            vertexShader={CHILLED_MIST_VERTEX_SHADER}
            fragmentShader={CHILLED_MIST_FRAGMENT_SHADER}
            uniforms={mistUniforms}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Hollow Satin Reusable Straw */}
        <group position={[-0.26, 0.72, -0.06]} rotation={[0.06, 0, 0.22]}>
          <mesh geometry={strawGeometry} position={[0, 0.08, 0]}>
            <meshStandardMaterial
              color="#184735"
              roughness={0.18}
              metalness={0.06}
              envMapIntensity={1.5}
            />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.047, 0.047, 0.075, 24]} />
            <meshStandardMaterial color="#d8ac54" roughness={0.22} metalness={0.9} />
          </mesh>
        </group>
      </group>

      {/* Sibling Brushed Stainless Steel Barista Shaker & Glossy Pour Stream */}
      {mode === 'scroll' && (
        <group ref={shakerRigRef}>
          <group ref={shakerMeshGroupRef} scale={0.84} visible={false}>
            {/* Brushed Stainless Steel Body */}
            <mesh geometry={shakerBodyGeometry}>
              <meshPhysicalMaterial
                color="#eef2f5"
                metalness={0.96}
                roughness={0.19}
                roughnessMap={brushedMetalMap}
                bumpMap={brushedMetalMap}
                bumpScale={0.005}
                clearcoat={0.48}
                clearcoatRoughness={0.1}
                envMapIntensity={2.35}
              />
            </mesh>
            {/* Polished Brushed Brass Collar */}
            <mesh position={[0, 0.24, 0]}>
              <cylinderGeometry args={[0.369, 0.365, 0.072, 48]} />
              <meshPhysicalMaterial
                color="#ddb25b"
                metalness={0.94}
                roughness={0.16}
                clearcoat={0.45}
                clearcoatRoughness={0.12}
                envMapIntensity={2.2}
              />
            </mesh>
            {/* Brushed Steel Strainer Cap */}
            <mesh position={[0, 0.59, 0]}>
              <cylinderGeometry args={[0.105, 0.14, 0.07, 32]} />
              <meshPhysicalMaterial
                color="#d8dfe5"
                metalness={0.96}
                roughness={0.16}
                clearcoat={0.4}
                clearcoatRoughness={0.1}
                envMapIntensity={2.3}
              />
            </mesh>
            {/* Machined Specular Lip Ring on Strainer Cap */}
            <mesh position={[0, 0.624, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.104, 0.006, 10, 32]} />
              <meshPhysicalMaterial
                color="#f7fafc"
                metalness={0.98}
                roughness={0.08}
                clearcoat={0.6}
                clearcoatRoughness={0.05}
                envMapIntensity={2.8}
              />
            </mesh>
          </group>

          {/* Glossy Tapered Liquid Pour Stream */}
          <mesh ref={streamMeshRef} geometry={streamGeometry} visible={false}>
            <meshPhysicalMaterial
              ref={streamMatRef}
              color="#784623"
              roughness={0.06}
              metalness={0}
              clearcoat={1}
              clearcoatRoughness={0.04}
              envMapIntensity={2.2}
              transparent
              opacity={0.94}
            />
          </mesh>
        </group>
      )}
    </>
  );
};
