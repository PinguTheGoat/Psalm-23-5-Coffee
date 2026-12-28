import { FC, useRef } from 'react';
import beanRoll from '@/assets/cup/bean-roll.webp';
import beanRollSoft from '@/assets/cup/bean-roll-soft.webp';
import CupCanvas, { CupHandle } from '@/components/ui/CupCanvas';
import { cn } from '@/lib/utils';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

/** Where each bean floats, in % of the cup's own box; depth sets how far it drifts. */
const BEANS = [
  { x: -4, y: 22, size: 9, depth: 0.5, roll: 11 },
  { x: 97, y: 9, size: 7, depth: 0.9, roll: 9 },
  { x: 88, y: 54, size: 13, depth: 1.5, roll: 13, soft: true },
  { x: 6, y: 66, size: 7, depth: 0.7, roll: 8 },
  { x: 20, y: 4, size: 6, depth: 0.4, roll: 10 },
  { x: 74, y: 91, size: 8, depth: 1.1, roll: 12 },
  { x: 13, y: 92, size: 14, depth: 1.8, roll: 14, soft: true },
];

/** The space left for the latte in hero-wide.webp, in that picture's own pixels */
const PICTURE = { width: 1800, height: 1012 };
const GAP = { centre: 1309, top: 178, width: 534, table: 930 };

const MAX_POINTER_TURN = 16;
const BOB_SECONDS = 5.6;
const clamp = gsap.utils.clamp(0, 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * The latte that floats in the opening picture. On wide screens it lifts out of the
 * picture, travels down the page while the picture melts away behind it, and lands
 * exactly on the glass in the pouring section.
 * Must sit inside the positioned element that wraps all three.
 */
const TravellingCup: FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const cupRef = useRef<CupHandle>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const scope = root?.parentElement;
      const part = (name: string) => scope?.querySelector<HTMLElement>(`[data-${name}]`);
      const home = part('cup-start');
      const glass = part('cup-end');
      const scene = part('scene');
      const shadow = part('scene-shadow');
      const veil = part('scene-veil');
      const pour = document.getElementById('flight');
      if (!root || !home || !glass || !scene || !shadow || !veil || !pour) return;

      gsap.matchMedia().add(
        {
          wide: '(min-width: 1024px) and (orientation: landscape)',
          still: '(prefers-reduced-motion: reduce)',
          any: 'all',
        },
        (context) => {
          const { wide, still } = context.conditions as { wide: boolean; still: boolean };
          const travels = wide && !still;
          const beans = gsap.utils.toArray<HTMLElement>('.cup-bean', root);

          let from = { x: 0, y: 0, w: 1 };
          let to = from;
          let landing = 1;
          let viewport = 1;
          let bow = 0;
          let table = { x: 0, y: 0 };
          // Every layout read happens here, never while scrolling
          const measure = () => {
            const frame = scope?.getBoundingClientRect();
            if (!frame) return;
            viewport = window.innerHeight;
            landing = pour.offsetTop;
            if (wide) {
              const w = scene.clientWidth;
              const h = scene.clientHeight;
              // Same arithmetic as object-cover with object-position 72% 62%
              const zoom = Math.max(w / PICTURE.width, h / PICTURE.height);
              const left = (w - PICTURE.width * zoom) * 0.72;
              const top = (h - PICTURE.height * zoom) * 0.62;
              from = {
                x: left + (GAP.centre - GAP.width / 2) * zoom,
                y: top + GAP.top * zoom,
                w: GAP.width * zoom,
              };
              table = { x: left + GAP.centre * zoom, y: top + GAP.table * zoom };
              shadow.style.width = `${from.w * 0.72}px`;
            } else {
              const a = home.getBoundingClientRect();
              from = { x: a.left - frame.left, y: a.top - frame.top, w: a.width };
            }
            to = from;
            if (travels) {
              // The glass sits at the bottom centre of its canvas (object-contain, object-bottom)
              const b = glass.getBoundingClientRect();
              const pin = glass.closest('.sticky')?.getBoundingClientRect();
              const w = Math.min(b.width, b.height / 1.4);
              if (pin)
                to = {
                  x: b.left - frame.left + (b.width - w) / 2,
                  y: landing + (b.top - pin.top) + (b.height - w * 1.4),
                  w,
                };
              // Swing out past the addresses, as far as the window allows
              bow = Math.max(
                0,
                Math.min(w * 0.22, frame.width - Math.max(from.x + from.w, to.x + w)),
              );
            }
            root.style.width = `${to.w}px`;
          };

          let pointer = 0;
          let glide = 0;
          let turn = 0;
          const render = (time = 0) => {
            const scroll = window.scrollY;
            const p = clamp(scroll / landing);
            const arc = Math.sin(p * Math.PI);
            const past = Math.max(0, scroll - landing);

            glide = lerp(glide, pointer, 0.08);
            const target = Math.sin(p * Math.PI * 2) * 44 + glide * MAX_POINTER_TURN * (1 - p);
            turn = still || p === 1 ? 0 : lerp(turn, target, 0.16);
            cupRef.current?.turn(turn);

            // Bob less and less, so the cup lines up with the glass when it lands
            const calm = still ? 0 : travels ? 1 - p ** 3 : 1;
            const bob = Math.sin((time / BOB_SECONDS) * Math.PI * 2);
            // Once the pouring section is pinned, stay with it while the glass of ice takes over
            const handover = travels ? smooth(clamp(past / (viewport * 0.14))) : 0;
            const x = lerp(from.x, to.x, smooth(p)) + arc * bow;
            const y = lerp(from.y, to.y, p) + (travels ? past : 0) + (bob * 9 - 5) * calm;
            const scale = lerp(from.w / to.w, 1, smooth(p));
            const tilt = still ? 0 : arc * -9 + bob * 1.3 * calm;
            root.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${scale.toFixed(4)}) rotate(${tilt.toFixed(3)}deg)`;
            root.style.opacity = String(1 - handover);
            root.style.visibility = handover === 1 ? 'hidden' : 'visible';
            glass.style.opacity = travels ? String(handover) : '';

            if (still) return;
            beans.forEach((bean, i) => {
              const { depth } = BEANS[i];
              bean.style.transform = `translate3d(${(glide * depth * -14).toFixed(2)}px,${(-p * depth * 90).toFixed(2)}px,0)`;
            });
            if (!travels) return;
            const lift = clamp(p * 3.2);
            const melt = smooth(clamp((p - 0.05) / 0.72));
            // Out of the picture once it has melted, so it costs nothing while pouring
            scene.style.visibility = melt === 1 ? 'hidden' : 'visible';
            veil.style.opacity = melt.toFixed(3);
            shadow.style.transform = `translate3d(${table.x.toFixed(1)}px,${table.y.toFixed(1)}px,0) translate(-50%,-50%) scale(${(1 - bob * 0.04 + lift * 0.5).toFixed(3)})`;
            shadow.style.opacity = ((1 - lift) * (0.9 + bob * 0.1)).toFixed(3);
          };

          measure();
          render();
          ScrollTrigger.addEventListener('refresh', measure);
          const sizes = new ResizeObserver(() => {
            measure();
            render(gsap.ticker.time);
          });
          [home, glass, scene].forEach((el) => sizes.observe(el));
          const stop = () => {
            sizes.disconnect();
            ScrollTrigger.removeEventListener('refresh', measure);
            [glass, scene, veil, shadow].forEach((el) => el.removeAttribute('style'));
          };
          if (still) return stop;

          const run = (on: boolean) => {
            gsap.ticker.remove(render);
            if (on) gsap.ticker.add(render);
            else render();
            root.dataset.live = String(on);
          };
          const view = ScrollTrigger.create({
            start: 0,
            end: () => landing + window.innerHeight * 0.5,
            onToggle: (self) => run(self.isActive),
          });
          run(window.scrollY <= view.end);

          const onMove = (event: PointerEvent) => {
            if (event.pointerType === 'mouse')
              pointer = (event.clientX / window.innerWidth) * 2 - 1;
          };
          window.addEventListener('pointermove', onMove, { passive: true });
          gsap.from('.cup-enter', { yPercent: 10, autoAlpha: 0, duration: 1.4, ease: 'expo.out' });

          return () => {
            stop();
            gsap.ticker.remove(render);
            window.removeEventListener('pointermove', onMove);
          };
        },
      );
    },
    { scope: rootRef },
  );

  return (
    <div
      ref={rootRef}
      className="absolute left-0 top-0 z-20 origin-top-left pointer-events-none invisible will-change-transform"
    >
      <div className="cup-enter relative">
        <CupCanvas ref={cupRef} className="w-full" />
        {BEANS.map((bean, i) => (
          <span
            key={i}
            className={cn(
              'cup-bean absolute block aspect-square overflow-hidden will-change-transform',
              bean.y < 15 && 'max-md:hidden',
            )}
            style={{ left: `${bean.x}%`, top: `${bean.y}%`, width: `${bean.size}%` }}
            aria-hidden="true"
          >
            <img
              src={bean.soft ? beanRollSoft : beanRoll}
              alt=""
              className="bean-roll block h-full max-w-none"
              style={{ animationDuration: `${bean.roll}s`, animationDelay: `${-i * 1.7}s` }}
            />
          </span>
        ))}
      </div>
    </div>
  );
};

export default TravellingCup;
