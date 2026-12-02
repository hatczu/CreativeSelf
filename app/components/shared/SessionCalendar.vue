<script setup lang="ts">
import { computed, ref, watch } from 'vue';

/**
 * Month calendar for picking one of a service's sessions. Highlights days with seats,
 * marks full days, and dots days where you already have another activity.
 */
export interface CalendarSession {
  id: string;
  date: string;
  time: string;
  seatsLeft: number;
}

const props = defineProps<{ sessions: CalendarSession[] }>();
/** The chosen session id. */
const sessionId = defineModel<string | null>({ default: null });

const sub = useSubscription();

// --- Calendar ---
const calendarDays = Array.from({ length: CALENDAR_DAYS }, (_, i) => i + 1);
/** This service's sessions grouped by day of the month. */
const sessionsByDay = computed(() => {
  const map = new Map<number, CalendarSession[]>();
  for (const x of props.sessions) {
    const d = dayOfMonth(x.date);
    if (d) map.set(d, [...(map.get(d) ?? []), x]);
  }
  return map;
});
/** Days that already have one of your other activities. */
const bookedDays = computed(() => {
  const map = new Map<number, string[]>();
  for (const a of sub.selectedActivities) {
    const d = dayOfMonth(a.session?.date);
    if (d) map.set(d, [...(map.get(d) ?? []), a.name]);
  }
  return map;
});
const selectedDay = ref<number | null>(null);
/** Number of days with at least one session that still has seats. */
const openDayCount = computed(() => [...sessionsByDay.value.values()].filter((list) => list.some((x) => x.seatsLeft > 0)).length);
const daySessions = computed(() => (selectedDay.value ? (sessionsByDay.value.get(selectedDay.value) ?? []) : []));
const dayState = (day: number) => {
  const list = sessionsByDay.value.get(day);
  if (!list) return 'none';
  return list.some((x) => x.seatsLeft > 0) ? 'open' : 'full';
};
const pickDay = (day: number) => {
  if (dayState(day) !== 'open') return;
  selectedDay.value = day;
  sessionId.value = sessionsByDay.value.get(day)?.find((x) => x.seatsLeft > 0)?.id ?? null;
};
const dayTitle = (day: number) => {
  const parts: string[] = [];
  const list = sessionsByDay.value.get(day);
  if (list) parts.push(list.map((x) => `${x.time} (${x.seatsLeft ? `${x.seatsLeft} seats left` : 'full'})`).join(', '));
  const booked = bookedDays.value.get(day);
  if (booked) parts.push(`You have: ${booked.join(', ')}`);
  return parts.join(' · ') || undefined;
};


// Keep the highlighted day in step with the chosen session (e.g. when a parent preselects one).
watch(
  sessionId,
  (id) => {
    const d = dayOfMonth(props.sessions.find((x) => x.id === id)?.date);
    if (d) selectedDay.value = d;
  },
  { immediate: true },
);
</script>

<template>
  <div>
    <!-- Month view (shared calendar style) -->
    <div class="mt-2">
      <div class="flex items-baseline justify-between gap-2">
        <p class="text-xs font-semibold text-[#1a1a28]">{{ CALENDAR_MONTH_LABEL }}</p>
        <p class="text-[11px] text-[#717182]">{{ openDayCount }} {{ openDayCount === 1 ? 'date' : 'dates' }} available</p>
      </div>

      <div class="mt-3 grid grid-cols-7 gap-1 text-center">
        <span v-for="(w, i) in CALENDAR_WEEKDAYS" :key="i" :class="CALENDAR_WEEKDAY_CLASS">{{ w }}</span>
      </div>
      <div class="mt-2 grid grid-cols-7 gap-y-1.5">
        <span v-for="n in CALENDAR_OFFSET" :key="`pad-${n}`" />
        <button
          v-for="day in calendarDays"
          :key="day"
          type="button"
          :disabled="dayState(day) !== 'open'"
          :title="dayTitle(day)"
          :aria-label="`${CALENDAR_MONTH_LABEL.split(' ')[0]} ${day}${dayState(day) === 'open' ? ', available' : dayState(day) === 'full' ? ', full' : ''}`"
          :aria-pressed="selectedDay === day"
          :class="
            calendarDayClass({
              selected: selectedDay === day,
              marked: dayState(day) === 'open',
              struck: dayState(day) === 'full',
              muted: dayState(day) === 'none',
              clickable: true,
            })
          "
          @click="pickDay(day)"
        >
          {{ day }}
          <span
            v-if="bookedDays.has(day)"
            class="absolute -bottom-0.5 h-1 w-1 rounded-full bg-[#7c4dff]"
          />
        </button>
      </div>

      <div class="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[#5b6472]">
        <span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-[#e8f9ff] ring-1 ring-[#1aa8d6]/20" /> Available</span>
        <span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-[#1aa8d6]" /> Your pick</span>
        <span class="flex items-center gap-1.5"><span class="h-1.5 w-1.5 rounded-full bg-[#7c4dff]" /> Already booked</span>
      </div>
    </div>

    <!-- Times on the chosen day -->
    <div v-if="daySessions.length" class="mt-2 space-y-1.5" role="radiogroup" aria-label="Session time">
      <button
        v-for="x in daySessions"
        :key="x.id"
        type="button"
        role="radio"
        :aria-checked="sessionId === x.id"
        :disabled="x.seatsLeft === 0"
        :class="[
          'flex w-full items-center justify-between gap-3 rounded-brand-sm border px-3 py-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-50',
          sessionId === x.id ? 'border-[#1aa8d6] bg-[#f2fbfe]' : 'border-[#e3ecef] hover:border-[#1aa8d6]/40',
        ]"
        @click="sessionId = x.id"
      >
        <span class="min-w-0">
          <span class="block text-xs font-semibold text-[#1a1a28]">{{ x.date }}</span>
          <span class="text-[11px] text-[#717182]">{{ x.time }}</span>
        </span>
        <span class="shrink-0 text-[10px] font-medium text-[#5b6472]">
          {{ x.seatsLeft ? `${x.seatsLeft} seats left` : 'Full' }}
        </span>
      </button>
      <p v-if="selectedDay && bookedDays.has(selectedDay)" class="text-[11px] text-[#7c4dff]">
        You already have {{ bookedDays.get(selectedDay)!.join(', ') }} this day.
      </p>
    </div>
    <p v-else class="mt-2 text-[11px] text-[#717182]">Pick a highlighted day to see its times.</p>
  </div>
</template>
