import { FC, Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { BottleFlavor, PsalmLatteBottle } from './PsalmLatteBottle';
import { cn } from '@/lib/utils';

const BOTTLES: Array<{
  id: BottleFlavor;
  name: string;
  price: string;
  description: string;
}> = [
  {
    id: 'spanish',
    name: 'Joy Spanish Latte',
    price: '₱125',
    description: 'Espresso shots with vanilla and velvet condensed milk, chilled in our square flask.',
  },
  {
    id: 'choco',
    name: 'Faithfulness Choco Drizzle',
    price: '₱120',
    description: 'Our signature blend of rich dark chocolates—crafted for take-home comfort.',
  },
];

export const BottleShowcase: FC = () => {
  const [flavor, setFlavor] = useState<BottleFlavor>('spanish');
  const [hasEntered, setHasEntered] = useState(false);
  const [inView, setInView] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [reduceMotion, setReduceMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const mountObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          mountObserver.disconnect();
        }
      },
      { rootMargin: '350px 0px' },
    );
    mountObserver.observe(node);

    const viewObserver = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 },
    );
    viewObserver.observe(node);

    return () => {
      mountObserver.disconnect();
      viewObserver.disconnect();
    };
  }, []);

  const activeBottle = BOTTLES.find((b) => b.id === flavor) ?? BOTTLES[0];

  return (
    <div
      ref={containerRef}
      className="mt-16 rounded-[2rem] border border-white/12 bg-gradient-to-br from-[#1b4636] via-[#163a2c] to-[#102b21] text-sanctuary-foreground overflow-hidden shadow-[0_24px_48px_hsl(156_52%_6%_/_0.42),inset_0_1px_0_hsl(40_60%_85%_/_0.14)]"
    >
      <div className="grid lg:grid-cols-12 items-center">
        {/* Left Copy & Interactive Selector */}
        <div className="lg:col-span-7 p-8 sm:p-10 lg:p-14 flex flex-col gap-6 relative z-10">
          <div className="flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-bright shadow-[0_0_10px_hsl(39_82%_72%_/_0.8)]" />
            <span className="eyebrow-label text-accent-bright">
              Bottled Cold Series · 3D Preview
            </span>
          </div>

          <h3 className="font-heading text-3xl sm:text-4xl lg:text-5xl text-sanctuary-foreground leading-[1.08] text-balance">
            Take the Sanctuary Home
          </h3>

          <p className="text-sanctuary-foreground/80 text-base sm:text-lg max-w-xl leading-relaxed text-pretty">
            {activeBottle.description}
          </p>

          {/* Flavor Toggle */}
          <div className="flex flex-wrap gap-3 pt-1" role="group" aria-label="Select bottled flavor">
            {BOTTLES.map((item) => {
              const selected = item.id === flavor;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFlavor(item.id)}
                  aria-pressed={selected}
                  className={cn(
                    'rounded-full px-5 py-2.5 text-sm font-semibold transition-[background-color,color,transform,box-shadow] duration-200 ease-out active:scale-[0.96]',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright focus-visible:ring-offset-2 focus-visible:ring-offset-sanctuary',
                    selected
                      ? 'btn-accent py-2.5 px-5'
                      : 'btn-ghost-dark py-2.5 px-5',
                  )}
                >
                  <span>{item.name}</span>
                  <span className="ml-2 tabular-nums opacity-85">{item.price}</span>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-sanctuary-foreground/65 tracking-wide">
            Drag to rotate 360° · Move pointer to inspect
          </p>
        </div>

        {/* Right 3D Bottle Studio Stage */}
        <div
          className={cn(
            'lg:col-span-5 relative h-[350px] sm:h-[400px] lg:h-[430px] select-none touch-none overflow-hidden',
            'bg-gradient-to-b from-[#173d2f]/90 via-[#123125] to-[#0c2219] lg:border-l lg:border-white/8',
            isDragging ? 'cursor-grabbing' : 'cursor-grab',
          )}
          aria-label="Interactive 3D bottle preview. Drag horizontally to rotate 360 degrees."
        >
          {/* Flavor-Responsive Warm Golden Studio Glow Behind Bottle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out"
            style={{
              opacity: flavor === 'spanish' ? 1 : 0,
              background:
                'radial-gradient(circle at 50% 48%, rgba(242, 197, 124, 0.34) 0%, rgba(231, 169, 85, 0.14) 38%, rgba(12, 34, 25, 0) 72%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out"
            style={{
              opacity: flavor === 'choco' ? 1 : 0,
              background:
                'radial-gradient(circle at 50% 48%, rgba(212, 152, 92, 0.30) 0%, rgba(132, 74, 38, 0.18) 40%, rgba(12, 34, 25, 0) 74%)',
            }}
          />

          {/* Subtle Studio Pedestal Floor Pool */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
            style={{
              background:
                'radial-gradient(ellipse 68% 42% at 50% 82%, rgba(5, 16, 11, 0.65) 0%, rgba(5, 16, 11, 0) 75%)',
            }}
          />

          {hasEntered && (
            <CanvasErrorBoundary>
              <Canvas
                frameloop={inView ? 'always' : 'demand'}
                dpr={[1, 1.5]}
                camera={{ position: [0, 0.18, 4.3], fov: 36 }}
                gl={{
                  alpha: true,
                  antialias: true,
                  powerPreference: 'high-performance',
                  stencil: false,
                  toneMapping: THREE.ACESFilmicToneMapping,
                  toneMappingExposure: 1.1,
                }}
              >
                <Suspense fallback={null}>
                  <hemisphereLight args={['#fffaf0', '#241b15', 0.74]} />
                  <directionalLight position={[4.5, 6.2, 5.2]} intensity={2.5} color="#fff3df" />
                  <directionalLight position={[-4.5, 2.8, -3.5]} intensity={1.7} color="#d9efe4" />
                  <Environment resolution={128} frames={1}>
                    {/* Key Vertical Studio Softbox for PET & Aluminum Cap */}
                    <Lightformer
                      form="rect"
                      intensity={4.8}
                      color="#fff7e8"
                      position={[4.2, 1.4, 2.6]}
                      scale={[1.05, 7.0, 1]}
                      target={[0, 0, 0]}
                    />
                    {/* Cool Rim Strip for Crisp Glass Edge Definition */}
                    <Lightformer
                      form="rect"
                      intensity={3.4}
                      color="#edf6ff"
                      position={[-4.4, 1.2, 2.2]}
                      scale={[0.9, 6.6, 1]}
                      target={[0, 0, 0]}
                    />
                    {/* Overhead Softbox for Beveled Silver Cap Specular */}
                    <Lightformer
                      form="rect"
                      intensity={3.1}
                      color="#fffdf8"
                      position={[0, 5.8, 1.2]}
                      scale={[5.2, 3.6, 1]}
                      target={[0, 0, 0]}
                    />
                    {/* Warm Roastery Bounce Fill */}
                    <Lightformer
                      form="rect"
                      intensity={1.7}
                      color="#ffdda8"
                      position={[2.4, -1.6, 3.4]}
                      scale={[2.6, 1.8, 1]}
                      target={[0, 0, 0]}
                    />
                  </Environment>
                  <PsalmLatteBottle
                    flavor={flavor}
                    reduceMotion={reduceMotion}
                    onDragChange={setIsDragging}
                  />
                  <ContactShadows
                    position={[0, -1.04, 0]}
                    opacity={0.62}
                    scale={3.3}
                    blur={1.75}
                    far={2.6}
                    color="#06140e"
                    frames={1}
                  />
                </Suspense>
              </Canvas>
            </CanvasErrorBoundary>
          )}

          {/* Subtle Interactive Micro-Hint Pill */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3.5 inset-x-0 flex justify-center"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0b1f17]/75 px-3 py-1 text-[11px] font-medium tracking-wide text-sanctuary-foreground/75 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-bright/85" />
              Drag to rotate 360° · Move pointer to inspect
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
