<script setup lang="ts">
import { computed, ref } from 'vue';
import { PhCalendarBlank, PhCaretRight, PhCheck, PhMagnifyingGlass } from '@phosphor-icons/vue';

interface UpcomingSession {
  id: string;
  title: string;
  provider: string;
  date: string;
  time: string;
  place: string;
  color: string;
  emoji: string;
  guests: string;
  isDynamic?: boolean;
  /** Day of the month for the calendar (null when no session is picked yet). */
  day: number | null;
  /** People attending (corporate plans). */
  teamSize?: number;
}

interface PastSession {
  title: string;
  provider: string;
  date: string;
  color: string;
  emoji: string;
}

const defaultUpcoming: UpcomingSession[] = [
  {
    id: 'watercolour-without-perfection',
    title: 'Watercolour without perfection',
    provider: 'Studio Lumen · Heart of Art',
    date: 'Thursday, Aug 8',
    time: '3:00 PM · 90 min',
    place: 'Lumen Studio, Shoreditch',
    color: '#EF4444',
    emoji: '🎨',
    guests: 'Included in your plan',
    day: 8,
  },
];

const past: PastSession[] = [
  { title: 'The five-sense chocolate workshop', provider: 'Cocoa Collective · Chowdown', date: 'Tuesday, Jul 23', color: '#F59E0B', emoji: '🍫' },
  { title: 'Bring the energy back: rhythm lab', provider: 'The Rhythm Room · Moves & Grooves', date: 'Friday, Jul 12', color: '#8B5CF6', emoji: '💃' },
];

const sub = useSubscription();
const tab = ref<'upcoming' | 'past'>('upcoming');


// Format selected activities from subscription state into upcoming sessions
const allUpcoming = computed<UpcomingSession[]>(() => {
  const dynamicUpcoming: UpcomingSession[] = sub.selectedActivities.map((act) => ({
    id: act.id,
    title: act.name,
    provider: `${act.vendorName} · ${act.category}`,
    date: act.session?.date ?? 'Date to be arranged',
    time: act.session ? `${act.session.time} · ${act.duration}` : act.duration,
    place: act.location,
    color: act.color || '#33C4F0',
    emoji: act.symbol || '🎨',
    guests: `Included in ${sub.planName}`,
    isDynamic: true,
    day: dayOfMonth(act.session?.date),
    teamSize: act.teamSize,
  }));
  const all = [...dynamicUpcoming, ...defaultUpcoming.filter((d) => !dynamicUpcoming.some((dyn) => dyn.id === d.id))];
  // Soonest first; sessions without a date go last.
  return all.sort((a, b) => (a.day ?? 99) - (b.day ?? 99));
});

const calendarDays = Array.from({ length: CALENDAR_DAYS }, (_, index) => index + 1);
const calendarOffset = CALENDAR_OFFSET;
/** Booked sessions per day of the month, for highlighting the calendar. */
const bookedByDay = computed(() => {
  const map = new Map<number, string[]>();
  for (const x of allUpcoming.value) {
    if (x.day) map.set(x.day, [...(map.get(x.day) ?? []), x.title]);
  }
  return map;
});
const undatedCount = computed(() => allUpcoming.value.filter((x) => !x.day).length);

const sessionStats = (actId: string) => {
  const isConfirmed = sub.isVendorConfirmed(actId);
  const activityInvites = sub.employeeInvites.filter((i) => i.activityId === actId && i.status !== 'Cancelled');
  const used = activityInvites.length;
  // The team size chosen when the service was added, else the plan's seats per activity.
  const capacity = sub.selectedActivities.find((a) => a.id === actId)?.teamSize ?? (sub.employeeSlotsPerActivity || 8);
  const percent = Math.min(100, Math.round((used / capacity) * 100));
  const going = activityInvites.filter((i) => i.status === 'Going').length;
  return { isConfirmed, used, capacity, percent, going };
};

const tabButtonClass = (value: 'upcoming' | 'past') => [
  'flex w-full items-center justify-between rounded-brand-sm px-3 py-2 text-left text-xs font-bold transition',
  tab.value === value ? 'bg-[#1aa8d6] text-white' : 'text-[#717182] hover:bg-[#e8f9ff]',
];
const countClass = (value: 'upcoming' | 'past') => [
  'rounded-brand-sm px-1.5 py-0.5 text-[10px] font-extrabold',
  tab.value === value ? 'bg-white/25 text-white' : 'bg-[#f2fbfe] text-[#717182]',
];
</script>

<template>
  <div class="min-h-screen bg-[#f7fcff] text-[#1a1a28]" style="font-family: 'Century Gothic', CenturyGothic, AppleGothic, sans-serif">
    <UniversalSidebar />


    <div
      class="mx-auto grid max-w-[1320px] gap-6 px-5 pt-6 pb-28 sm:px-8 sm:pt-8 lg:gap-8 lg:py-10 lg:pb-14 lg:pl-[104px] lg:pr-10 lg:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[200px_minmax(0,1fr)_260px] 2xl:max-w-[1600px] 2xl:gap-7 2xl:py-12 2xl:grid-cols-[280px_minmax(0,1fr)_280px]"
    >
      <!-- Left: view filter (same pattern as Experience Themes on Discover) -->
      <aside class="hidden lg:block">
        <div class="sticky top-8 bg-white p-5 shadow-[0_12px_36px_rgba(28,118,155,.07)]" style="border-radius: 20px 20px 64px 20px">
          <p class="text-sm font-extrabold text-[#1a1a28]">Your calendar</p>
          <div class="mt-3 space-y-2">
            <button type="button" :class="tabButtonClass('upcoming')" @click="tab = 'upcoming'">
              <span class="flex items-center gap-2"><PhCalendarBlank :size="14" /> Upcoming</span>
              <span :class="countClass('upcoming')">{{ allUpcoming.length }}</span>
            </button>
            <button type="button" :class="tabButtonClass('past')" @click="tab = 'past'">
              <span class="flex items-center gap-2"><PhCheck :size="14" /> Past sessions</span>
              <span :class="countClass('past')">{{ past.length }}</span>
            </button>
          </div>
        </div>
      </aside>

      <main class="min-w-0">
        <!-- Mobile: plan summary + view toggle -->
        <div class="mb-6 space-y-4 lg:hidden">
          <PlanSummaryCard compact />
          <div class="flex gap-2">
            <button type="button" :class="tabButtonClass('upcoming')" @click="tab = 'upcoming'">Upcoming · {{ allUpcoming.length }}</button>
            <button type="button" :class="tabButtonClass('past')" @click="tab = 'past'">Past · {{ past.length }}</button>
          </div>
        </div>

        <header class="overflow-hidden bg-white p-6 shadow-[0_16px_42px_rgba(28,118,155,.08)]" style="border-radius: 20px 20px 64px 20px">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 class="text-3xl font-extrabold leading-tight">{{ tab === 'upcoming' ? 'My bookings' : 'Past sessions' }}</h1>
              <p class="mt-1.5 text-sm text-[#717182]">
                {{ tab === 'upcoming' ? `Booked with your ${sub.planName} plan.` : 'The moments you made time for.' }}
              </p>
            </div>
            <span class="rounded-brand-sm bg-[#e8f9ff] px-3 py-1.5 text-xs font-semibold text-[#147c9e]">
              {{ tab === 'upcoming' ? allUpcoming.length : past.length }}
              {{ (tab === 'upcoming' ? allUpcoming.length : past.length) === 1 ? 'session' : 'sessions' }}
            </span>
          </div>
        </header>

        <div class="mt-6 space-y-4">
          <!-- Past -->
          <template v-if="tab === 'past'">
            <article
              v-for="session in past"
              :key="session.title"
              class="flex items-center gap-4 bg-white p-5 shadow-[0_12px_36px_rgba(28,118,155,.07)]"
              style="border-radius: 20px 20px 48px 20px"
            >
              <div class="grid h-12 w-12 shrink-0 place-items-center text-xl" style="border-radius: 14px 14px 26px 14px" :style="{ background: `${session.color}15` }">
                {{ session.emoji }}
              </div>
              <div class="min-w-0">
                <p class="text-[11px] font-semibold uppercase tracking-[.14em] text-[#147c9e]">{{ session.date }}</p>
                <h2 class="mt-0.5 truncate text-base font-extrabold text-[#1a1a28]">{{ session.title }}</h2>
                <p class="text-xs text-[#717182]">{{ session.provider }}</p>
              </div>
            </article>
          </template>

          <!-- Upcoming -->
          <template v-else>
            <NuxtLink
              v-for="session in allUpcoming"
              :key="session.id"
              :to="`/bookings/${session.id}`"
              class="group flex items-center gap-4 bg-white p-5 no-underline shadow-[0_12px_36px_rgba(28,118,155,.07)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_48px_rgba(28,118,155,.12)] sm:p-6"
              style="border-radius: 20px 20px 48px 20px"
            >
              <div
                class="grid h-12 w-12 shrink-0 place-items-center text-2xl"
                style="border-radius: 14px 14px 26px 14px"
                :style="{ background: `${session.color}15` }"
              >
                {{ session.emoji }}
              </div>

              <div class="min-w-0 flex-1">
                <p class="text-[11px] font-semibold uppercase tracking-[.14em] text-[#147c9e]">{{ session.provider }}</p>
                <h3 class="mt-0.5 truncate text-lg font-extrabold leading-snug text-[#1a1a28] transition group-hover:text-[#147c9e]">
                  {{ session.title }}
                </h3>
                <p class="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#5b6472]">
                  <span :class="session.day ? 'font-semibold text-[#1a1a28]' : 'font-semibold text-[#92590a]'">{{ session.date }}</span>
                  <span>·</span><span>{{ session.time }}</span>
                  <template v-if="sub.planType === 'corporate'">
                    <span>·</span>
                    <span>{{ sessionStats(session.id).used }}/{{ sessionStats(session.id).capacity }} seats filled</span>
                  </template>
                </p>
              </div>

              <div class="flex shrink-0 items-center gap-3">
                <span
                  :class="[
                    'hidden items-center gap-1.5 text-xs font-medium sm:inline-flex',
                    sessionStats(session.id).isConfirmed ? 'text-[#059669]' : 'text-[#92590a]',
                  ]"
                >
                  <span :class="['h-2 w-2 rounded-full', sessionStats(session.id).isConfirmed ? 'bg-[#10b981]' : 'bg-[#f59e0b]']" />
                  {{ sessionStats(session.id).isConfirmed ? 'Confirmed' : 'Awaiting confirmation' }}
                </span>
                <PhCaretRight :size="16" class="text-[#a0a4b0] transition group-hover:translate-x-0.5 group-hover:text-[#147c9e]" />
              </div>
            </NuxtLink>
          </template>
        </div>

        <NuxtLink
          to="/discover/services"
          class="mt-7 inline-flex items-center gap-2 rounded-brand bg-[#1aa8d6] px-5 py-3 text-sm font-semibold text-white no-underline transition hover:bg-[#1592bb]"
        >
          <PhMagnifyingGlass :size="16" /> Discover another experience
        </NuxtLink>
      </main>

      <!-- Right: plan + calendar -->
      <aside class="min-w-0 lg:col-start-2 xl:col-start-auto">
        <div class="sticky top-8 space-y-6">
          <PlanSummaryCard compact class="hidden lg:block" />
          <div class="bg-white p-5 shadow-[0_12px_36px_rgba(28,118,155,.07)]" style="border-radius: 20px 20px 64px 20px">
            <div class="flex items-baseline justify-between gap-2">
              <p class="text-xs font-semibold text-[#1a1a28]">{{ CALENDAR_MONTH_LABEL }}</p>
              <p class="text-[11px] text-[#717182]">Your booked days</p>
            </div>
            <div class="mt-3 grid grid-cols-7 gap-1 text-center">
              <span v-for="(w, i) in CALENDAR_WEEKDAYS" :key="i" :class="CALENDAR_WEEKDAY_CLASS">{{ w }}</span>
            </div>
            <div class="mt-2 grid grid-cols-7 gap-y-1.5">
              <span v-for="n in calendarOffset" :key="`pad-${n}`" />
              <div
                v-for="day in calendarDays"
                :key="day"
                :title="bookedByDay.get(day)?.join(', ')"
                :class="calendarDayClass({ selected: bookedByDay.has(day) })"
              >
                {{ day }}
                <span
                  v-if="(bookedByDay.get(day)?.length ?? 0) > 1"
                  class="absolute -right-0.5 -top-0.5 grid h-3.5 w-3.5 place-items-center rounded-full bg-[#7c4dff] text-[8px] text-white"
                >
                  {{ bookedByDay.get(day)?.length }}
                </span>
              </div>
            </div>
            <p v-if="undatedCount" class="mt-4 text-[11px] text-[#92590a]">
              {{ undatedCount }} {{ undatedCount === 1 ? 'booking has' : 'bookings have' }} no date yet.
            </p>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>
