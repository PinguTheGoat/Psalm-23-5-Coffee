import { FC, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Preload } from '@react-three/drei';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { PsalmIcedCup } from './PsalmIcedCup';
import { CoffeeParticles } from './CoffeeParticles';
import { cupPose } from './cupScrollState';
import { cn } from '@/lib/utils';

const SHADOW_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SHADOW_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    // Tight contact umbra directly beneath the cup punt + soft studio penumbra
    float umbra = exp(-r * r * 9.5) * 0.44;
    float penumbra = exp(-r * r * 2.4) * 0.22;
    float edgeFade = smoothstep(1.0, 0.72, r);
    float alpha = (umbra + penumbra) * edgeFade * uOpacity;

    // Deep espresso-charcoal shadow that grounds cleanly on both dark pine and warm cream
    vec3 shadowCol = vec3(0.06, 0.04, 0.025);
    gl_FragColor = vec4(shadowCol, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Lightweight, zero-render-target grounded contact shadow that tracks the scrolling cup pose.
 */
const CupGroundedShadow: FC<{ reduceMotion?: boolean }> = ({ reduceMotion = false }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  const shadowGeometry = useMemo(() => new THREE.PlaneGeometry(2.55, 2.55), []);
  const shadowMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uOpacity: { value: 1 },
        },
        vertexShader: SHADOW_VERTEX_SHADER,
        fragmentShader: SHADOW_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      shadowGeometry.dispose();
      shadowMaterial.dispose();
    };
  }, [shadowGeometry, shadowMaterial]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dt = Math.min(delta, 0.05);
    if (cupPose.visibility <= 0.02) {
      mesh.visible = false;
      shadowMaterial.uniforms.uOpacity.value = 0;
      return;
    }

    mesh.visible = true;
    const floatBreath = reduceMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.35) * 0.025;
    const targetScale = cupPose.scale * cupPose.visibility;
    const nextScale = THREE.MathUtils.damp(mesh.scale.x, targetScale * (1 - floatBreath), 12, dt);

    mesh.position.x = THREE.MathUtils.damp(mesh.position.x, cupPose.x, 14, dt);
    mesh.position.y = THREE.MathUtils.damp(
      mesh.position.y,
      cupPose.y - 1.07 * targetScale,
      14,
      dt,
    );
    mesh.position.z = THREE.MathUtils.damp(mesh.position.z, cupPose.z - 0.04, 14, dt);
    mesh.scale.setScalar(Math.max(0.0001, nextScale));

    shadowMaterial.uniforms.uOpacity.value = THREE.MathUtils.damp(
      shadowMaterial.uniforms.uOpacity.value,
      cupPose.visibility * (0.94 - floatBreath * 2.0),
      12,
      dt,
    );
  });

  return (
    <mesh
      ref={meshRef}
      geometry={shadowGeometry}
      material={shadowMaterial}
      position={[cupPose.x, cupPose.y - 1.07 * cupPose.scale, cupPose.z - 0.04]}
      rotation={[-Math.PI / 2, 0, 0]}
      renderOrder={0}
    />
  );
};

const CupStudioLights: FC = () => (
  <>
    <hemisphereLight args={['#fffaf0', '#231b15', 0.72]} />
    <directionalLight position={[4.5, 6.5, 5.5]} intensity={2.45} color="#fff4e2" />
    <directionalLight position={[-4.5, 3.2, -4.0]} intensity={1.75} color="#dff2e8" />
    <Environment resolution={128} frames={1}>
      {/* Main warm softbox key */}
      <Lightformer
        form="rect"
        intensity={4.3}
        color="#fff6e6"
        position={[4.5, 1.2, 2.8]}
        scale={[1.1, 7.2, 1]}
        target={[0, 0, 0]}
      />
      {/* Razor-sharp vertical studio strip-box for PET lip, droplet & shaker catchlights */}
      <Lightformer
        form="rect"
        intensity={5.4}
        color="#fffbf2"
        position={[3.2, 1.4, 4.2]}
        scale={[0.36, 6.2, 1]}
        target={[0, 0, 0]}
      />
      {/* Cool botanical fill strip for crisp contrast on warm cream & dark pine */}
      <Lightformer
        form="rect"
        intensity={3.2}
        color="#edf7ff"
        position={[-4.8, 1.0, 2.2]}
        scale={[1.0, 6.8, 1]}
        target={[0, 0, 0]}
      />
      {/* Overhead silk diffuser */}
      <Lightformer
        form="rect"
        intensity={2.5}
        color="#fffaf0"
        position={[0, 6.0, 1.2]}
        scale={[5.5, 3.8, 1]}
        target={[0, 0, 0]}
      />
      {/* Warm Edison bounce fill */}
      <Lightformer
        form="rect"
        intensity={1.7}
        color="#ffdda8"
        position={[2.8, -1.8, 3.8]}
        scale={[2.6, 1.8, 1]}
        target={[0, 0, 0]}
      />
      {/* Golden rim halo ring for silhouette separation on dark pine sections */}
      <Lightformer
        form="ring"
        intensity={2.5}
        color="#f6dba6"
        position={[-0.6, 3.2, -4.6]}
        scale={[4.8, 4.8, 1]}
        target={[0, 0, 0]}
      />
    </Environment>
  </>
);

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

/**
 * Fixed desktop 3D stage that stays above backgrounds and follows GSAP ScrollTrigger.
 * Pauses frameloop when scrolled past the upper half of the page.
 */
export const ScrollCupStage: FC<{ active?: boolean; elevated?: boolean }> = ({
  active = true,
  elevated = false,
}) => {
  const reduceMotion = usePrefersReducedMotion();
  const isDesktop = useIsDesktop();

  if (!isDesktop) return null;

  return (
    <div
      className={cn(
        'pointer-events-none [&_*]:pointer-events-none fixed inset-0 hidden lg:block',
        elevated ? 'z-[60]' : 'z-20',
        !active && 'opacity-0 invisible',
      )}
      aria-hidden="true"
    >
      <CanvasErrorBoundary>
        <Canvas
          frameloop={active ? 'always' : 'demand'}
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.25, 7.8], fov: 35 }}
          eventSource={typeof document !== 'undefined' ? document.body : undefined}
          eventPrefix="client"
          style={{ pointerEvents: 'none' }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
            stencil: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <Suspense fallback={null}>
            <CupStudioLights />
            <CupGroundedShadow reduceMotion={reduceMotion} />
            <CoffeeParticles
              mode="scroll"
              reduceMotion={reduceMotion}
              beanCount={14}
              moteCount={36}
            />
            <PsalmIcedCup mode="scroll" reduceMotion={reduceMotion} />
            <Preload all />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
};

/**
 * Compact 3D cup preview for mobile & tablet hero layout.
 */
export const HeroCupMobile: FC = () => {
  const reduceMotion = usePrefersReducedMotion();
  const isDesktop = useIsDesktop();

  if (isDesktop) return null;

  return (
    <div className="lg:hidden relative mx-auto h-[320px] w-full max-w-[300px]" aria-hidden="true">
      <CanvasErrorBoundary>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.1, 5.2], fov: 36 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
            stencil: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <Suspense fallback={null}>
            <CupStudioLights />
            <CoffeeParticles
              mode="static"
              reduceMotion={reduceMotion}
              beanCount={6}
              moteCount={16}
            />
            <PsalmIcedCup mode="static" reduceMotion={reduceMotion} />
            <ContactShadows
              position={[0, -1.15, 0]}
              opacity={0.48}
              scale={4.5}
              blur={2.2}
              far={3}
              frames={1}
            />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
};
