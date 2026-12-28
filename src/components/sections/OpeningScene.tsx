import { FC } from 'react';
import heroWide from '@/assets/drinks/hero-wide.webp';
import heroPortrait from '@/assets/drinks/hero-portrait.webp';

/**
 * The picture behind the opening. On wide screens it stays in place while the page
 * scrolls over it and melts into the pouring section, which starts from the same green.
 * TravellingCup drives the melt, so the cup and its background always move together.
 */
const OpeningScene: FC = () => (
  <div className="absolute inset-x-0 top-0 lg:landscape:motion-safe:bottom-[320svh]">
    <div
      data-scene
      className="relative h-[86svh] min-h-[45rem] md:min-h-[38rem] max-h-[64rem] lg:landscape:max-h-none lg:landscape:h-svh lg:landscape:motion-safe:sticky lg:landscape:motion-safe:top-0 overflow-hidden"
    >
      <picture>
        <source media="(max-width: 767px)" srcSet={heroPortrait} />
        <img
          src={heroWide}
          alt="Iced mocha with whipped cream and strawberry matcha in Psalm 23:5 cups, with the café’s evening lights behind them"
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover object-[50%_100%] md:object-[72%_62%] md:portrait:top-auto md:portrait:bottom-0 md:portrait:h-3/5"
        />
      </picture>
      <div
        className="absolute inset-0 bg-gradient-to-b from-sanctuary/85 via-sanctuary/30 via-45% to-transparent to-60% md:bg-gradient-to-r md:from-sanctuary/90 md:via-sanctuary/45 md:to-60% md:portrait:bg-gradient-to-b md:portrait:from-sanctuary md:portrait:from-40% md:portrait:via-sanctuary/40 md:portrait:via-60% md:portrait:to-75%"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,hsl(var(--sanctuary)),hsl(var(--sanctuary)/0.74)_30%,hsl(var(--sanctuary)/0.3)_62%,transparent)]"
        aria-hidden="true"
      />
      <div
        data-scene-shadow
        className="absolute left-0 top-0 h-10 rounded-[50%] bg-[radial-gradient(closest-side,rgb(0_0_0/0.7),transparent)] will-change-transform max-lg:hidden portrait:hidden"
        aria-hidden="true"
      />
      <div
        data-scene-veil
        className="absolute inset-0 bg-sanctuary opacity-0 will-change-[opacity]"
        aria-hidden="true"
      />
    </div>
  </div>
);

export default OpeningScene;
