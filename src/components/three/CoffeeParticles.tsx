import { FC, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { cupPose } from './cupScrollState';
import {
  createCoffeeBeanBumpTexture,
  createCoffeeBeanGeometry,
} from './coffeeProcedural';

interface CoffeeParticlesProps {
  mode?: 'scroll' | 'static';
  reduceMotion?: boolean;
  beanCount?: number;
  moteCount?: number;
}

interface BeanOrbitSeed {
  radius: number;
  angle: number;
  yBase: number;
  zDepth: number;
  orbitSpeed: number;
  bobSpeed: number;
  bobAmp: number;
  scale: number;
  rotInit: [number, number, number];
  rotSpeed: [number, number, number];
  roastHex: string;
}

const ROAST_PALETTE = [
  '#26130a',
  '#331a0e',
  '#3d2011',
  '#2c160b',
  '#452514',
];

function seededRandom(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

const BOKEH_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReduceMotion;
  uniform vec2 uParallax;

  attribute float aScale;
  attribute float aPhase;
  attribute float aAlpha;
  attribute float aSpeed;

  varying float vAlpha;
  varying float vPhase;

  void main() {
    float t = uTime * (1.0 - uReduceMotion);
    vec3 pos = position;

    // Gentle orbital drift & vertical float
    float angle = t * aSpeed * 0.14;
    float c = cos(angle);
    float s = sin(angle);
    pos.xz = mat2(c, -s, s, c) * pos.xz;
    pos.y += sin(t * (0.45 + aSpeed * 0.3) + aPhase) * 0.14 * (1.0 - uReduceMotion);

    // Subtle depth-weighted mouse parallax
    float depthFactor = 0.45 + clamp((pos.z + 1.5) * 0.35, 0.0, 1.0);
    pos.x += uParallax.x * 0.42 * depthFactor;
    pos.y += uParallax.y * 0.28 * depthFactor;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.72 + 0.28 * sin(t * 1.45 + aPhase * 3.1);
    vAlpha = aAlpha * mix(twinkle, 0.85, uReduceMotion);
    vPhase = aPhase;

    float dist = max(-mvPosition.z, 1.5);
    gl_PointSize = clamp(aScale * uPixelRatio * (185.0 / dist), 3.0, 42.0);
  }
`;

const BOKEH_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacity;

  varying float vAlpha;
  varying float vPhase;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float r = length(uv) * 2.0;
    if (r > 1.0) discard;

    // Cinema depth-of-field bokeh disc: warm glowing core + delicate outer aperture ring
    float core = smoothstep(1.0, 0.12, r) * 0.58;
    float ring = exp(-pow((r - 0.72) / 0.16, 2.0)) * 0.52;
    float softEdge = smoothstep(1.0, 0.82, r);
    float shape = (core + ring) * softEdge;

    // Warm Edison-gold filament spectrum
    vec3 edisonCore = vec3(1.0, 0.91, 0.72);
    vec3 edisonAmber = vec3(0.86, 0.61, 0.26);
    vec3 col = mix(edisonCore, edisonAmber, smoothstep(0.15, 0.85, r));

    float alpha = shape * vAlpha * uOpacity;
    if (alpha < 0.004) discard;

    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const CoffeeParticles: FC<CoffeeParticlesProps> = ({
  mode = 'scroll',
  reduceMotion = false,
  beanCount = 14,
  moteCount = 36,
}) => {
  const { gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const beansMeshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const parallaxRef = useRef(new THREE.Vector2(0, 0));

  const beanGeometry = useMemo(() => createCoffeeBeanGeometry(), []);
  const beanBumpMap = useMemo(() => createCoffeeBeanBumpTexture(), []);

  const beanMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        roughness: 0.34,
        metalness: 0.04,
        clearcoat: 0.58,
        clearcoatRoughness: 0.24,
        bumpMap: beanBumpMap,
        bumpScale: 0.012,
        envMapIntensity: 1.95,
      }),
    [beanBumpMap],
  );

  // Deterministic sculpted bean orbital ring well clear of the cup & shaker
  const beanSeeds = useMemo<BeanOrbitSeed[]>(() => {
    const seeds: BeanOrbitSeed[] = [];
    for (let i = 0; i < beanCount; i++) {
      const r1 = seededRandom(i * 11.3 + 1.7);
      const r2 = seededRandom(i * 29.7 + 4.3);
      const r3 = seededRandom(i * 47.1 + 8.9);
      const r4 = seededRandom(i * 63.9 + 2.1);
      const r5 = seededRandom(i * 81.3 + 5.7);

      // Even angular spread with organic jitter
      const baseAngle = (i / beanCount) * Math.PI * 2 + (r1 - 0.5) * 0.36;
      const radius = 1.28 + r2 * 0.92;
      const yBase = -1.05 + (i / Math.max(beanCount - 1, 1)) * 2.15 + (r3 - 0.5) * 0.28;
      const zDepth = (r4 - 0.52) * 0.55;

      seeds.push({
        radius,
        angle: baseAngle,
        yBase,
        zDepth,
        orbitSpeed: (0.07 + r4 * 0.09) * (i % 2 === 0 ? 1 : -1),
        bobSpeed: 0.65 + r3 * 0.65,
        bobAmp: 0.06 + r5 * 0.08,
        scale: 0.078 + r5 * 0.044,
        rotInit: [r1 * Math.PI * 2, r2 * Math.PI * 2, r3 * Math.PI * 2],
        rotSpeed: [
          (r2 - 0.5) * 0.45,
          (r3 - 0.5) * 0.55,
          (r4 - 0.5) * 0.35,
        ],
        roastHex: ROAST_PALETTE[i % ROAST_PALETTE.length],
      });
    }
    return seeds;
  }, [beanCount]);

  // Edison-gold bokeh dust motes geometry & shader material
  const moteGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(moteCount * 3);
    const scales = new Float32Array(moteCount);
    const phases = new Float32Array(moteCount);
    const alphas = new Float32Array(moteCount);
    const speeds = new Float32Array(moteCount);

    for (let i = 0; i < moteCount; i++) {
      const r1 = seededRandom(i * 17.1 + 101.3);
      const r2 = seededRandom(i * 33.7 + 207.9);
      const r3 = seededRandom(i * 51.3 + 313.1);
      const r4 = seededRandom(i * 71.9 + 419.7);

      const angle = r1 * Math.PI * 2;
      const radius = 0.95 + Math.pow(r2, 0.72) * 1.95;
      const y = (r3 - 0.5) * 2.9;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius * 0.85 - 0.15;

      // Mix of crisp tiny golden specks and larger soft foreground/background bokeh discs
      scales[i] = i % 5 === 0 ? 0.52 + r4 * 0.48 : 0.18 + r4 * 0.28;
      phases[i] = r1 * Math.PI * 2;
      alphas[i] = i % 5 === 0 ? 0.22 + r3 * 0.18 : 0.28 + r3 * 0.24;
      speeds[i] = (0.35 + r4 * 0.75) * (i % 2 === 0 ? 1 : -1);
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    return geo;
  }, [moteCount]);

  const moteMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
          uReduceMotion: { value: reduceMotion ? 1 : 0 },
          uParallax: { value: new THREE.Vector2(0, 0) },
          uOpacity: { value: 1 },
        },
        vertexShader: BOKEH_VERTEX_SHADER,
        fragmentShader: BOKEH_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // Assign per-instance roasted espresso color variation & initial transforms
  useEffect(() => {
    const mesh = beansMeshRef.current;
    if (!mesh) return;

    const color = new THREE.Color();
    beanSeeds.forEach((seed, idx) => {
      const x = Math.cos(seed.angle) * seed.radius;
      const z = Math.sin(seed.angle) * seed.radius + seed.zDepth;
      dummy.position.set(x, seed.yBase, z);
      dummy.rotation.set(seed.rotInit[0], seed.rotInit[1], seed.rotInit[2]);
      dummy.scale.setScalar(seed.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);

      color.set(seed.roastHex);
      mesh.setColorAt(idx, color);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [beanSeeds, dummy]);

  // Keep reduceMotion & pixelRatio uniforms synced
  useEffect(() => {
    moteMaterial.uniforms.uReduceMotion.value = reduceMotion ? 1 : 0;
    moteMaterial.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
  }, [gl, moteMaterial, reduceMotion]);

  // Clean GPU resource disposal on unmount
  useEffect(() => {
    return () => {
      beanGeometry.dispose();
      beanBumpMap.dispose();
      beanMaterial.dispose();
      moteGeometry.dispose();
      moteMaterial.dispose();
    };
  }, [beanGeometry, beanBumpMap, beanMaterial, moteGeometry, moteMaterial]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    const beansMesh = beansMeshRef.current;
    if (!group || !beansMesh) return;

    const dt = Math.min(delta, 0.05);
    const elapsed = reduceMotion ? 0 : state.clock.elapsedTime;

    // Smooth mouse parallax vector
    const targetPx = reduceMotion ? 0 : state.pointer.x;
    const targetPy = reduceMotion ? 0 : state.pointer.y;
    parallaxRef.current.x = THREE.MathUtils.damp(parallaxRef.current.x, targetPx, 5, dt);
    parallaxRef.current.y = THREE.MathUtils.damp(parallaxRef.current.y, targetPy, 5, dt);

    moteMaterial.uniforms.uTime.value = elapsed;
    moteMaterial.uniforms.uParallax.value.copy(parallaxRef.current);

    if (mode === 'scroll') {
      if (cupPose.visibility <= 0.02) {
        group.visible = false;
        moteMaterial.uniforms.uOpacity.value = 0;
        return;
      }

      group.visible = true;
      group.position.x = THREE.MathUtils.damp(
        group.position.x,
        cupPose.x + parallaxRef.current.x * 0.16,
        10,
        dt,
      );
      group.position.y = THREE.MathUtils.damp(
        group.position.y,
        cupPose.y + parallaxRef.current.y * 0.1,
        10,
        dt,
      );
      group.position.z = THREE.MathUtils.damp(group.position.z, cupPose.z, 10, dt);

      const targetScale = cupPose.scale * cupPose.visibility;
      const nextScale = THREE.MathUtils.damp(group.scale.x, targetScale, 12, dt);
      group.scale.setScalar(Math.max(0.0001, nextScale));

      moteMaterial.uniforms.uOpacity.value = THREE.MathUtils.damp(
        moteMaterial.uniforms.uOpacity.value,
        cupPose.visibility,
        10,
        dt,
      );
    } else {
      group.visible = true;
      moteMaterial.uniforms.uOpacity.value = 0.85;
    }

    if (reduceMotion) return;

    // Update orbital positions & slow artisan tumble for sculpted beans
    for (let i = 0; i < beanSeeds.length; i++) {
      const seed = beanSeeds[i];
      const angle = seed.angle + elapsed * seed.orbitSpeed;
      const baseX = Math.cos(angle) * seed.radius;
      const baseZ = Math.sin(angle) * seed.radius + seed.zDepth;
      const depthParallax = 0.45 + THREE.MathUtils.clamp((baseZ + 1.5) * 0.35, 0, 1);

      const x = baseX + parallaxRef.current.x * 0.24 * depthParallax;
      const y =
        seed.yBase +
        Math.sin(elapsed * seed.bobSpeed + seed.angle) * seed.bobAmp +
        parallaxRef.current.y * 0.16 * depthParallax;

      dummy.position.set(x, y, baseZ);
      dummy.rotation.set(
        seed.rotInit[0] + elapsed * seed.rotSpeed[0],
        seed.rotInit[1] + elapsed * seed.rotSpeed[1],
        seed.rotInit[2] + elapsed * seed.rotSpeed[2],
      );
      dummy.scale.setScalar(seed.scale);
      dummy.updateMatrix();
      beansMesh.setMatrixAt(i, dummy.matrix);
    }

    beansMesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group
      ref={groupRef}
      position={mode === 'static' ? [0, 0, 0] : [cupPose.x, cupPose.y, cupPose.z]}
      scale={mode === 'static' ? 0.92 : cupPose.scale}
    >
      {/* Instanced 3D Sculpted Roasted Coffee Beans */}
      <instancedMesh
        ref={beansMeshRef}
        args={[beanGeometry, beanMaterial, beanCount]}
        renderOrder={2}
      />

      {/* Warm Edison-Gold Cinema Bokeh Dust Motes */}
      <points geometry={moteGeometry} material={moteMaterial} renderOrder={7} />
    </group>
  );
};
