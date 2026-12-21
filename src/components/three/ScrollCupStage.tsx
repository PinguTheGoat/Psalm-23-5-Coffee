import { FC, Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { PsalmIcedCup } from './PsalmIcedCup';
import { cn } from '@/lib/utils';

const CupStudioLights: FC = () => (
  <>
    <hemisphereLight args={['#fff7e8', '#8fb29d', 0.95]} />
    <directionalLight position={[4, 6, 5]} intensity={1.9} color="#fff3dc" />
    <directionalLight position={[-4, 2, -3]} intensity={0.9} color="#b7d8c6" />
    <pointLight position={[2, -1, 3]} intensity={3} distance={10} color="#f2c57c" />
    <Environment resolution={128} frames={1}>
      <Lightformer
        form="rect"
        intensity={2.4}
        color="#ffe8c2"
        position={[4, 3, 4]}
        scale={[6, 4, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={1.3}
        color="#cfe4d8"
        position={[-5, 2, 2]}
        scale={[5, 5, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="ring"
        intensity={1.6}
        color="#dfbf70"
        position={[0, 5, -2]}
        scale={[4, 4, 1]}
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

/**
 * Fixed desktop 3D stage that stays above backgrounds and follows GSAP ScrollTrigger.
 * Pauses frameloop when scrolled past the upper half of the page.
 */
export const ScrollCupStage: FC<{ active?: boolean; elevated?: boolean }> = ({
  active = true,
  elevated = false,
}) => {
  const reduceMotion = usePrefersReducedMotion();

  return (
    <div
      className={cn(
        'pointer-events-none fixed inset-0 hidden lg:block',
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
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance', stencil: false }}
        >
          <Suspense fallback={null}>
            <CupStudioLights />
            <PsalmIcedCup mode="scroll" reduceMotion={reduceMotion} />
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

  return (
    <div className="lg:hidden relative mx-auto h-[320px] w-full max-w-[300px]" aria-hidden="true">
      <CanvasErrorBoundary>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.1, 5.2], fov: 36 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance', stencil: false }}
        >
          <Suspense fallback={null}>
            <CupStudioLights />
            <PsalmIcedCup mode="static" reduceMotion={reduceMotion} />
            <ContactShadows
              position={[0, -1.15, 0]}
              opacity={0.45}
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
