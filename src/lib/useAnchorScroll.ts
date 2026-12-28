import { MouseEvent, useCallback } from 'react';
import { useLenis } from 'lenis/react';

/** Click handler for in-page links: smooth when Lenis runs, native jump otherwise. */
export function useAnchorScroll() {
  const lenis = useLenis();
  return useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      const href = e.currentTarget.getAttribute('href');
      if (!lenis || !href?.startsWith('#')) return;
      e.preventDefault();
      lenis.scrollTo(href, { duration: 1.1 });
    },
    [lenis],
  );
}
