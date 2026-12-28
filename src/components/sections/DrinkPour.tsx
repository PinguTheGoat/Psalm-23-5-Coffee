import { FC, useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { SIGNATURE_FLIGHT } from '@/data/menu';
import { Frame, loadFrame } from '@/lib/frames';
import { ScrollTrigger, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

// Ray-traced frames, src/assets/drinks/<drink id>-00.webp (ice only) to -10.webp (finished)
const FRAME_URLS = import.meta.glob<string>('@/assets/drinks/*-[0-9][0-9].webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
const FRAMES = SIGNATURE_FLIGHT.map((drink) =>
  Object.keys(FRAME_URLS)
    .filter((path) => path.includes(`/${drink.id}-`))
    .sort()
    .map((path) => FRAME_URLS[path]),
);
const LAST = FRAMES[0].length - 1;

/** Each drink fills over the first 70% of its share of the scroll, then rests. */
const POUR_SHARE = 0.7;
const FADE_SHARE = 0.08;
/** The first glass waits this long, while the travelling cup hands over to it. */
const LANDING_SHARE = 0.12;

const DrinkPour: FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const lenis = useLenis();

  useGSAP(
    (_, contextSafe) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx || !contextSafe) return;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) return;

      const frames: (Frame | undefined)[][] = FRAMES.map(() => []);
      let progress = 0;
      let drawn = '';

      // Never paint more pixels than the screen shows
      const fit = () => {
        const shown = Math.min(canvas.clientWidth, canvas.clientHeight / 1.4);
        const width = Math.min(1000, Math.round(shown * window.devicePixelRatio)) || 600;
        if (width === canvas.width) return;
        canvas.width = width;
        canvas.height = Math.round(width * 1.4);
        drawn = '';
      };

      const paint = (drink: number, frame: number, alpha: number) => {
        // Until a frame has arrived, show the nearest earlier one
        let f = frame;
        while (f > 0 && !frames[drink][f]) f--;
        const image = frames[drink][f];
        if (!image) return;
        ctx.globalAlpha = alpha;
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      };

      const draw = () => {
        const at = Math.min(progress * FRAMES.length, FRAMES.length - 0.0001);
        const drink = Math.floor(at);
        const local = at - drink;
        const wait = drink === 0 ? LANDING_SHARE : 0;
        const pos = Math.min(Math.max(0, local - wait) / (POUR_SHARE - wait), 1) * LAST;
        const frame = Math.floor(pos);
        const mix = Math.round((pos - frame) * 24) / 24;
        // Hand over from one finished drink to the next glass of ice
        const fade = Math.min(1, (1 - local) / FADE_SHARE, drink ? local / FADE_SHARE : 1);
        if (fadeRef.current) fadeRef.current.style.opacity = String(fade);
        setActive(drink);

        const key = `${drink}:${frame}:${mix}`;
        if (key === drawn) return;
        drawn = key;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        paint(drink, frame, 1);
        if (frame < LAST && mix) paint(drink, frame + 1, mix);
      };

      const sizes = new ResizeObserver(() => {
        fit();
        draw();
      });
      sizes.observe(canvas);

      // Start early and go in order, so every frame is ready before it is needed
      const loadAll = contextSafe(async () => {
        for (const [d, urls] of FRAMES.entries())
          for (let f = 0; f < urls.length; f += 3)
            await Promise.all(
              urls.slice(f, f + 3).map(async (url, i) => {
                frames[d][f + i] = await loadFrame(url);
                drawn = '';
                draw();
              }),
            ).catch(() => undefined);
      });
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top bottom+=100%',
        once: true,
        onEnter: () => void loadAll(),
      });
      ScrollTrigger.create({
        id: 'pour',
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          progress = self.progress;
          draw();
        },
      });
      return () => sizes.disconnect();
    },
    { scope: sectionRef },
  );

  // Late-loading fonts above this section move its start
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  const goTo = (index: number) => {
    const st = ScrollTrigger.getById('pour');
    if (!st) return;
    const y = st.start + ((st.end - st.start) * (index + POUR_SHARE + 0.1)) / FRAMES.length;
    if (lenis) lenis.scrollTo(y, { duration: 1.6 });
    else window.scrollTo({ top: y });
  };

  return (
    <section
      id="flight"
      ref={sectionRef}
      className="relative z-10 text-sanctuary-foreground motion-safe:h-[420svh]"
    >
      {/* Scroll-poured version */}
      <div className="motion-reduce:hidden sticky top-0 h-svh overflow-hidden">
        <div
          className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_34%,hsl(var(--sanctuary-elevated)),transparent)] md:bg-[radial-gradient(42%_62%_at_70%_52%,hsl(var(--sanctuary-elevated)),transparent)]"
          aria-hidden="true"
        />
        <div className="relative container-cafe h-full grid grid-rows-[1fr_auto] md:grid-rows-1 md:grid-cols-2 md:items-center gap-x-10">
          <div
            ref={fadeRef}
            className="relative min-h-0 h-full md:order-2 flex items-center justify-center pt-16 md:pt-20 md:pb-6"
          >
            <canvas
              ref={canvasRef}
              data-cup-end
              width={1000}
              height={1400}
              role="img"
              aria-label={`${SIGNATURE_FLIGHT[active].name} being poured over ice`}
              className="h-full max-h-[54rem] max-w-full object-contain object-bottom"
            />
          </div>

          <div className="pb-8 md:pb-0">
            <h2 className="text-2xl md:text-3xl text-accent-bright">Our three signatures</h2>
            <ul className="mt-3 md:mt-8 md:space-y-7">
              {SIGNATURE_FLIGHT.map((drink, index) => {
                const on = index === active;
                return (
                  <li key={drink.id} className={cn(!on && 'max-md:hidden')}>
                    <button
                      type="button"
                      onClick={() => goTo(index)}
                      aria-current={on}
                      className={cn(
                        'text-left min-h-11 transition-colors duration-300',
                        on
                          ? 'text-sanctuary-foreground'
                          : 'text-sanctuary-foreground/60 hover:text-sanctuary-foreground',
                      )}
                    >
                      <span
                        className={cn(
                          'block font-heading font-medium tracking-[-0.025em] leading-[1.05]',
                          on ? 'text-4xl lg:text-6xl' : 'text-2xl lg:text-3xl',
                        )}
                      >
                        {drink.name}
                      </span>
                    </button>
                    {on && (
                      <div className="mt-3 md:mt-4 max-w-[44ch] min-h-[8.5rem] md:min-h-0">
                        <p className="text-base lg:text-lg leading-relaxed text-sanctuary-foreground/85">
                          {drink.tastingNote}
                        </p>
                        <p className="mt-2 text-xl font-semibold tabular-nums text-accent-bright">
                          {drink.price}
                        </p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* Still version for people who ask for less motion */}
      <div className="motion-safe:hidden container-cafe py-24">
        <h2 className="section-title">Our three signatures</h2>
        <ul className="mt-12 grid gap-12 md:grid-cols-3">
          {SIGNATURE_FLIGHT.map((drink, index) => (
            <li key={drink.id}>
              <img
                src={FRAMES[index][LAST]}
                alt=""
                loading="lazy"
                className="w-full max-w-xs mx-auto"
              />
              <h3 className="mt-6 text-3xl">{drink.name}</h3>
              <p className="mt-3 leading-relaxed text-sanctuary-foreground/85">
                {drink.tastingNote}
              </p>
              <p className="mt-2 text-xl font-semibold tabular-nums text-accent-bright">
                {drink.price}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default DrinkPour;
