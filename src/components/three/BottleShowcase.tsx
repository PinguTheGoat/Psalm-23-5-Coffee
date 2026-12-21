import { FC, Suspense, useEffect, useRef, useState } from 'react';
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
  const [inView, setInView] = useState(false);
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

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const activeBottle = BOTTLES.find((b) => b.id === flavor) ?? BOTTLES[0];

  return (
    <div
      ref={containerRef}
      className="mt-16 clay-card-dark text-sanctuary-foreground overflow-hidden"
    >
      <div className="grid lg:grid-cols-12 items-center">
        {/* Left Copy & Interactive Selector */}
        <div className="lg:col-span-7 p-8 sm:p-10 lg:p-14 flex flex-col gap-6">
          <div className="flex items-center gap-3">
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
            Move your pointer across the flask to inspect the bottle label.
          </p>
        </div>

        {/* Right 3D Bottle Canvas */}
        <div
          className="lg:col-span-5 relative h-[340px] sm:h-[380px] bg-gradient-to-b from-sanctuary-elevated/70 to-sanctuary"
          aria-hidden="true"
        >
          <CanvasErrorBoundary>
            <Canvas
              frameloop={inView ? 'always' : 'demand'}
              dpr={[1, 1.5]}
              camera={{ position: [0, 0.2, 4.3], fov: 36 }}
              gl={{ alpha: true, antialias: true, powerPreference: 'high-performance', stencil: false }}
            >
              <Suspense fallback={null}>
                <hemisphereLight args={['#fff7e8', '#8fb29d', 0.95]} />
                <directionalLight position={[4, 5, 5]} intensity={1.9} color="#fff4df" />
                <directionalLight position={[-4, 2, -2]} intensity={0.9} color="#b7d8c6" />
                <Environment resolution={128} frames={1}>
                  <Lightformer
                    form="rect"
                    intensity={2.2}
                    color="#ffe8c4"
                    position={[3, 2, 4]}
                    scale={[5, 4, 1]}
                    target={[0, 0, 0]}
                  />
                  <Lightformer
                    form="rect"
                    intensity={1.3}
                    color="#cfe4d8"
                    position={[-4, 1, 2]}
                    scale={[4, 4, 1]}
                    target={[0, 0, 0]}
                  />
                </Environment>
                <PsalmLatteBottle flavor={flavor} reduceMotion={reduceMotion} />
                <ContactShadows
                  position={[0, -1.1, 0]}
                  opacity={0.5}
                  scale={3.8}
                  blur={2}
                  far={3}
                  frames={1}
                />
              </Suspense>
            </Canvas>
          </CanvasErrorBoundary>
        </div>
      </div>
    </div>
  );
};
