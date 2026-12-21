export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount);
}

/**
 * Parses a timeSlot string like "08:30 - 11:30 (Ca Sáng)" into ICS local time suffixes.
 * Falls back to 08:00 - 18:00 if no HH:MM range is found.
 */
export function parseTimeSlotToIcsRange(timeSlot: string): { start: string; end: string } {
  const match = timeSlot.match(/(\d{2}):(\d{2})\s*-\s*(\d{2}):(\d{2})/);
  if (!match) {
    return { start: '080000', end: '180000' };
  }
  const [, sh, sm, eh, em] = match;
  return {
    start: `${sh}${sm}00`,
    end: `${eh}${em}00`
  };
}
