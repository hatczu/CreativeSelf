/**
 * Booking calendar month. The sample sessions are all in August 2024, which starts on a
 * Thursday (3 empty cells in a Monday-first grid). Change these together if the data moves.
 */
export const CALENDAR_MONTH_LABEL = 'August 2024';
export const CALENDAR_DAYS = 31;
export const CALENDAR_OFFSET = 3;
export const CALENDAR_WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** "Thursday, Aug 12" -> 12, or null when there is no trailing day number. */
export const dayOfMonth = (date?: string | null): number | null => {
  const m = date?.match(/(\d{1,2})\s*$/);
  return m ? Number(m[1]) : null;
};

/**
 * Shared calendar day style (the Bookings calendar look): plain numbers, highlighted days as a
 * solid cyan circle. Every month grid in the app uses this so calendars look the same.
 * - selected: the highlighted / chosen day (solid cyan circle, white number)
 * - marked: a day with something on it that isn't selected (pale cyan circle, cyan number)
 * - muted: a day that can't be used (light grey number)
 * - struck: a full day (light grey number, struck through)
 * - pending: needs attention (pale amber circle)
 */
export const calendarDayClass = (state: {
  selected?: boolean;
  marked?: boolean;
  muted?: boolean;
  struck?: boolean;
  pending?: boolean;
  clickable?: boolean;
}) => [
  'relative mx-auto grid h-8 w-8 place-items-center rounded-full text-xs font-bold leading-none transition',
  state.selected
    ? 'bg-[#1aa8d6] text-white'
    : state.pending
      ? 'bg-[#f59e0b]/20 text-[#9a5d00]'
      : state.struck
        ? 'cursor-not-allowed text-[#c3c8d0] line-through'
        : state.muted
          ? 'cursor-default text-[#c3c8d0]'
          : state.marked
            ? 'bg-[#e8f9ff] text-[#147c9e]'
            : 'text-[#414153]',
  state.clickable && !state.selected && !state.muted && !state.struck && 'hover:bg-[#e8f9ff] hover:text-[#147c9e]',
];

/** Weekday header cell style for month grids. */
export const CALENDAR_WEEKDAY_CLASS = 'text-[10px] font-bold text-[#9aa1ae]';
