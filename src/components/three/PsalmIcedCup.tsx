import { FC, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { cupPose } from './cupScrollState';

interface PsalmIcedCupProps {
  mode?: 'scroll' | 'static';
  reduceMotion?: boolean;
}

const LIQUID_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  void main() {
    vUv = uv;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LIQUID_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uFlavor;
  uniform float uFill;
  varying vec2 vUv;
  varying vec3 vNormalView;

  void main() {
    float wave = sin(vUv.x * 18.8495 + uTime * 4.5) * 0.012 * step(0.06, uFill);
    float surface = uFill + wave;
    if (vUv.y > surface) discard;

    float h = vUv.y;
    float swirl = sin(vUv.x * 12.56637 + h * 7.0 + uTime * 0.45) * 0.055;
    float band = clamp(h + swirl, 0.0, 1.0);

    // 0: Love Psalm Signature Latte (warm oat -> caramel -> cocoa clay)
    vec3 latteBot = vec3(0.95, 0.89, 0.78);
    vec3 latteMid = vec3(0.75, 0.55, 0.37);
    vec3 latteTop = vec3(0.42, 0.25, 0.15);

    // 1: Time Strawberry Matcha (soft strawberry clay -> oat -> matcha clay)
    vec3 matchaBot = vec3(0.86, 0.36, 0.39);
    vec3 matchaMid = vec3(0.96, 0.93, 0.88);
    vec3 matchaTop = vec3(0.44, 0.68, 0.39);

    // 2: Patience Mocha Latte (velvety cocoa -> mocha clay -> cream)
    vec3 mochaBot = vec3(0.32, 0.19, 0.13);
    vec3 mochaMid = vec3(0.64, 0.45, 0.32);
    vec3 mochaTop = vec3(0.86, 0.74, 0.62);

    vec3 latteCol = mix(
      mix(latteBot, latteMid, smoothstep(0.08, 0.48, band)),
      latteTop,
      smoothstep(0.55, 0.95, band)
    );
    vec3 matchaCol = mix(
      mix(matchaBot, matchaMid, smoothstep(0.14, 0.48, band)),
      matchaTop,
      smoothstep(0.58, 0.92, band)
    );
    vec3 mochaCol = mix(
      mix(mochaBot, mochaMid, smoothstep(0.12, 0.52, band)),
      mochaTop,
      smoothstep(0.62, 0.96, band)
    );

    float t1 = clamp(uFlavor, 0.0, 1.0);
    float t2 = clamp(uFlavor - 1.0, 0.0, 1.0);
    vec3 baseColor = mix(mix(latteCol, matchaCol, t1), mochaCol, t2);

    float fresnel = pow(1.0 - abs(vNormalView.z), 2.1);
    float wrapLight = 0.88 + 0.12 * vNormalView.y;
    vec3 finalColor = baseColor * wrapLight + vec3(0.12, 0.10, 0.08) * fresnel;

    gl_FragColor = vec4(finalColor, 0.98);
  }
`;

const ICE_OFFSETS: Array<{ pos: [number, number, number]; rot: [number, number, number]; size: number }> = [
  { pos: [-0.14, 0.58, 0.08], rot: [0.4, 0.6, 0.2], size: 0.22 },
  { pos: [0.16, 0.61, -0.09], rot: [0.2, 1.1, 0.5], size: 0.24 },
  { pos: [0.02, 0.54, 0.17], rot: [0.8, 0.2, 0.4], size: 0.2 },
  { pos: [-0.18, 0.48, -0.13], rot: [0.5, 0.9, 0.7], size: 0.19 },
  { pos: [0.13, 0.49, 0.14], rot: [0.3, 0.4, 0.9], size: 0.21 },
  { pos: [0.0, 0.64, -0.02], rot: [0.6, 0.5, 0.1], size: 0.23 },
];

const LATTE_FOAM = new THREE.Color('#DFC6A6');
const MATCHA_FOAM = new THREE.Color('#5B8A43');
const MOCHA_FOAM = new THREE.Color('#B48D6D');

const LATTE_STREAM = new THREE.Color('#7A4A26');
const MATCHA_STREAM = new THREE.Color('#4E7F3A');
const MOCHA_STREAM = new THREE.Color('#3E2114');

export const PsalmIcedCup: FC<PsalmIcedCupProps> = ({
  mode = 'scroll',
  reduceMotion = false,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const shakerRigRef = useRef<THREE.Group>(null);
  const shakerMeshGroupRef = useRef<THREE.Group>(null);
  const streamMeshRef = useRef<THREE.Mesh>(null);
  const streamMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const meniscusRef = useRef<THREE.Mesh>(null);
  const meniscusMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const iceRef = useRef<THREE.InstancedMesh>(null);
  const dropletsRef = useRef<THREE.InstancedMesh>(null);

  const cupGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.95),
      new THREE.Vector2(0.46, -0.95),
      new THREE.Vector2(0.50, -0.91),
      new THREE.Vector2(0.68, 0.86),
      new THREE.Vector2(0.73, 0.90),
      new THREE.Vector2(0.73, 0.95),
      new THREE.Vector2(0.68, 0.95),
      new THREE.Vector2(0.65, 0.86),
      new THREE.Vector2(0.48, -0.90),
      new THREE.Vector2(0.0, -0.90),
    ];
    return new THREE.LatheGeometry(pts, 36);
  }, []);

  const decalGeometry = useMemo(() => {
    return new THREE.CylinderGeometry(
      0.618,
      0.542,
      0.72,
      32,
      1,
      true,
      -Math.PI * 0.26,
      Math.PI * 0.52,
    );
  }, []);

  // Cobbler Barista Shaker profile (base -> body -> shoulder -> strainer neck)
  const shakerBodyGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.58),
      new THREE.Vector2(0.24, -0.58),
      new THREE.Vector2(0.27, -0.54),
      new THREE.Vector2(0.36, 0.24),
      new THREE.Vector2(0.32, 0.40),
      new THREE.Vector2(0.16, 0.52),
      new THREE.Vector2(0.14, 0.62),
      new THREE.Vector2(0.08, 0.64),
      new THREE.Vector2(0.08, 0.56),
      new THREE.Vector2(0.0, 0.56),
    ];
    return new THREE.LatheGeometry(pts, 32);
  }, []);

  // Curved pour stream from downward-tilted shaker spout into cup center
  const streamGeometry = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0.275, 1.376, 0.02),
      new THREE.Vector3(0.05, 1.18, 0.01),
      new THREE.Vector3(0.02, -0.45, 0.0),
    );
    return new THREE.TubeGeometry(curve, 16, 0.044, 10, false);
  }, []);

  const liquidUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFlavor: { value: 0 },
      uFill: { value: 1 },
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

    if (ctx) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ctx.clearRect(0, 0, 512, 512);
        ctx.save();
        ctx.beginPath();
        ctx.arc(256, 256, 210, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, 46, 46, 420, 420);
        ctx.restore();
        texture.needsUpdate = true;
      };
      img.src = '/logo.png';
    }

    return texture;
  }, []);

  // Populate single-draw-call ice cubes
  useEffect(() => {
    const mesh = iceRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    ICE_OFFSETS.forEach((ice, idx) => {
      dummy.position.set(ice.pos[0], ice.pos[1], ice.pos[2]);
      dummy.rotation.set(ice.rot[0], ice.rot[1], ice.rot[2]);
      dummy.scale.set(ice.size, ice.size * 0.92, ice.size);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  // Populate condensation droplets in a single instanced mesh
  const dropletCount = 40;
  useEffect(() => {
    const mesh = dropletsRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    for (let i = 0; i < dropletCount; i++) {
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const seed2 = Math.sin(i * 78.233) * 43758.5453;
      const r1 = seed1 - Math.floor(seed1);
      const r2 = seed2 - Math.floor(seed2);

      const y = -0.75 + r1 * 1.42;
      const t = (y + 0.91) / 1.77;
      const wallRadius = THREE.MathUtils.lerp(0.505, 0.682, t);
      const angle = r2 * Math.PI * 2;
      const dropScale = 0.006 + ((i % 4) * 0.0018);

      dummy.position.set(
        Math.sin(angle) * wallRadius,
        y,
        Math.cos(angle) * wallRadius,
      );
      dummy.scale.set(dropScale, dropScale * 1.25, dropScale * 0.7);
      dummy.lookAt(
        Math.sin(angle) * (wallRadius + 1),
        y,
        Math.cos(angle) * (wallRadius + 1),
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      cupGeometry.dispose();
      decalGeometry.dispose();
      shakerBodyGeometry.dispose();
      streamGeometry.dispose();
      decalTexture.dispose();
    };
  }, [cupGeometry, decalGeometry, shakerBodyGeometry, streamGeometry, decalTexture]);

  // Pre-allocated color scratch to avoid GC in useFrame
  const scratchColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const group = rootRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    liquidUniforms.uTime.value = reduceMotion ? 0 : state.clock.elapsedTime;

    if (mode === 'static') {
      liquidUniforms.uFlavor.value = 0;
      liquidUniforms.uFill.value = 1;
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

    const currentFill = THREE.MathUtils.damp(
      liquidUniforms.uFill.value,
      cupPose.fill,
      14,
      dt,
    );
    liquidUniforms.uFill.value = currentFill;

    // Top meniscus tracks rising liquid surface & tapered cup wall
    if (meniscusRef.current && meniscusMatRef.current) {
      meniscusRef.current.visible = currentFill >= 0.05;
      meniscusRef.current.position.y = THREE.MathUtils.lerp(-0.85, 0.69, currentFill);
      const radiusRatio = THREE.MathUtils.lerp(0.744, 1.0, currentFill);
      meniscusRef.current.scale.set(radiusRatio, radiusRatio, 1);

      const f1 = THREE.MathUtils.clamp(currentFlavor, 0, 1);
      const f2 = THREE.MathUtils.clamp(currentFlavor - 1, 0, 1);
      scratchColor.copy(LATTE_FOAM).lerp(MATCHA_FOAM, f1).lerp(MOCHA_FOAM, f2);
      meniscusMatRef.current.color.copy(scratchColor);
    }

    // Ice cubes settle low when empty and float up with rising liquid
    if (iceRef.current) {
      const floatOffset = THREE.MathUtils.lerp(-0.68, 0, currentFill);
      const bob = reduceMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.4) * 0.012;
      iceRef.current.position.y = floatOffset + bob;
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
        streamMeshRef.current.scale.set(st, 1, st);
        const f1 = THREE.MathUtils.clamp(currentFlavor, 0, 1);
        const f2 = THREE.MathUtils.clamp(currentFlavor - 1, 0, 1);
        scratchColor.copy(LATTE_STREAM).lerp(MATCHA_STREAM, f1).lerp(MOCHA_STREAM, f2);
        streamMatRef.current.color.copy(scratchColor);
        streamMatRef.current.opacity = 0.92 * st;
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
        {/* Layered Liquid Body (open-ended so built-in cylinder cap never floats at top) */}
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.625, 0.465, 1.54, 32, 1, true]} />
          <shaderMaterial
            vertexShader={LIQUID_VERTEX_SHADER}
            fragmentShader={LIQUID_FRAGMENT_SHADER}
            uniforms={liquidUniforms}
            transparent
          />
        </mesh>

        {/* Top Cream Foam / Meniscus Rim */}
        <mesh ref={meniscusRef} position={[0, 0.69, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.622, 32]} />
          <meshStandardMaterial
            ref={meniscusMatRef}
            color="#DFC6A6"
            roughness={0.45}
            metalness={0.02}
          />
        </mesh>

        {/* Floating Matte Clay Ice Cubes (Single Instanced Draw Call) */}
        <instancedMesh ref={iceRef} args={[undefined, undefined, ICE_OFFSETS.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color="#eef7f4"
            roughness={0.58}
            metalness={0}
            transparent
            opacity={0.86}
          />
        </instancedMesh>

        {/* Outer Frosted Milky-Clay Cup Shell */}
        <mesh geometry={cupGeometry}>
          <meshPhysicalMaterial
            color="#fff8ee"
            roughness={0.48}
            metalness={0}
            clearcoat={0.25}
            clearcoatRoughness={0.35}
            envMapIntensity={1.1}
            transparent
            opacity={0.34}
            depthWrite={false}
          />
        </mesh>

        {/* Branded Psalm 23:5 Front Decal */}
        <mesh geometry={decalGeometry} position={[0, -0.04, 0]}>
          <meshStandardMaterial
            map={decalTexture}
            transparent
            roughness={0.35}
            metalness={0.05}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* Matte Condensation Beads (Single Instanced Draw Call) */}
        <instancedMesh ref={dropletsRef} args={[undefined, undefined, dropletCount]}>
          <sphereGeometry args={[1, 6, 6]} />
          <meshStandardMaterial
            color="#fff8ee"
            roughness={0.45}
            metalness={0}
            transparent
            opacity={0.4}
          />
        </instancedMesh>

        {/* Plump Matte Clay Straw */}
        <group position={[-0.26, 0.72, -0.06]} rotation={[0.06, 0, 0.22]}>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.046, 0.046, 1.55, 16]} />
            <meshStandardMaterial color="#215943" roughness={0.62} metalness={0.04} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.075, 16]} />
            <meshStandardMaterial color="#E7A955" roughness={0.5} metalness={0.08} />
          </mesh>
        </group>
      </group>

      {/* Sibling Matte Sculpted Clay Barista Shaker & Pour Stream Rig */}
      {mode === 'scroll' && (
        <group ref={shakerRigRef}>
          <group ref={shakerMeshGroupRef} scale={0.84} visible={false}>
            {/* Warm Oat-Ceramic Shaker Body */}
            <mesh geometry={shakerBodyGeometry}>
              <meshStandardMaterial
                color="#f2e8d8"
                metalness={0.04}
                roughness={0.65}
              />
            </mesh>
            {/* Honey Caramel Clay Collar */}
            <mesh position={[0, 0.24, 0]}>
              <cylinderGeometry args={[0.368, 0.364, 0.075, 32]} />
              <meshStandardMaterial color="#E7A955" metalness={0.08} roughness={0.52} />
            </mesh>
            {/* Matte Pine Strainer Tip Accent */}
            <mesh position={[0, 0.59, 0]}>
              <cylinderGeometry args={[0.105, 0.14, 0.07, 24]} />
              <meshStandardMaterial color="#215943" metalness={0.04} roughness={0.6} />
            </mesh>
          </group>

          {/* Plump Matte Liquid Pour Stream */}
          <mesh ref={streamMeshRef} geometry={streamGeometry} visible={false}>
            <meshStandardMaterial
              ref={streamMatRef}
              color="#7A4A26"
              roughness={0.42}
              metalness={0}
              transparent
              opacity={0.95}
            />
          </mesh>
        </group>
      )}
    </>
  );
};
