export interface CafeOpenStatus {
  isOpen: boolean;
  label: string;
}

/**
 * Computes whether Psalm 23:5 Coffee (open daily 11:00–24:00 Asia/Manila) is currently open.
 */
export function getCafeOpenStatus(now: Date = new Date()): CafeOpenStatus {
  const hourString = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila',
    hour: 'numeric',
    hour12: false,
  }).format(now);

  const hour = Number.parseInt(hourString, 10) % 24;
  const isOpen = hour >= 11 && hour < 24;

  return {
    isOpen,
    label: isOpen ? 'Open now · Until 12 AM' : 'Opens today at 11 AM',
  };
}
