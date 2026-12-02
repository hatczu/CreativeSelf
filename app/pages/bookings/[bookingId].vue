<script setup lang="ts">
import { computed, ref } from 'vue';
import { PhCaretLeft, PhCheck, PhClock, PhUsers } from '@phosphor-icons/vue';
import { mockActivities } from '~/data/subscriptionData';
import type { ActivityItem } from '~/types/subscription';

const route = useRoute();
const sub = useSubscription();
const bookingId = computed(() => route.params.bookingId as string);

const isSlotModalOpen = ref(false);

const fallbackActivity = computed<ActivityItem>(() => ({
  id: bookingId.value || 'ceramic-pottery-workshop',
  name: 'Watercolour without perfection',
  vendorId: 'studio-lumen',
  vendorName: 'Studio Lumen',
  category: 'Heart of Art',
  duration: '90 min',
  location: 'Lumen Studio, Shoreditch',
  description:
    'Designed to help individuals re-engage their creative intuition without the pressure of perfection. Explore color flows and wet-on-wet brush techniques.',
  color: '#EF4444',
  symbol: '🎨',
  image: 'https://images.unsplash.com/photo-1582201942988-13e60e4556ee?auto=format&fit=crop&w=1200&q=80',
  highlights: [
    'Guided watercolor blending techniques',
    'High quality cold-press paper & paints included',
    'Calming studio ambiance with herbal teas',
    'Take home your finished mounted artwork',
  ],
  whatToExpect: [
    { time: '00:00 - 00:15', title: 'Color Theory & Brush Warmup', detail: 'Exploring wet-on-wet wash and paint ratios.' },
    { time: '00:15 - 01:15', title: 'Guided Painting Session', detail: 'Creating your intuitive watercolor piece.' },
    { time: '01:15 - 01:30', title: 'Matting & Studio Showcase', detail: 'Frame mounting and drying time.' },
  ],
  requirements: ['No prior painting experience required.'],
  whatToBring: ['All materials are provided by the studio.'],
}));

// 1. user's selected activities, 2. global mock activities, 3. fallback default booking details
const activity = computed<ActivityItem>(
  () =>
    sub.selectedActivities.find((a) => a.id === bookingId.value) ||
    mockActivities.find((a) => a.id === bookingId.value) ||
    fallbackActivity.value,
);

const actId = computed(() => activity.value.id);
const isConfirmed = computed(() => sub.isVendorConfirmed(actId.value));
/** This page is for one of your booked services (so it can be cancelled). */
const isBooked = computed(() => sub.isActivitySelected(actId.value));
const invites = computed(() => sub.getInvitesForActivity(actId.value));
// The team size chosen when the service was added, else the plan's seats per activity.
const capacity = computed(() => activity.value.teamSize ?? (sub.employeeSlotsPerActivity || 8));
const usedCount = computed(() => invites.value.length);
const percent = computed(() => Math.min(100, Math.round((usedCount.value / capacity.value) * 100)));
const goingCount = computed(() => invites.value.filter((i) => i.status === 'Going').length);
const pendingCount = computed(() => invites.value.filter((i) => i.status === 'Pending').length);
</script>

<template>
  <div class="min-h-screen bg-[#f7fcff] text-[#1a1a28]" style="font-family: 'Century Gothic', CenturyGothic, AppleGothic, sans-serif">
    <UniversalSidebar />

    <EmployeeSlotManagerModal :is-open="isSlotModalOpen" :activity-id="actId" :activity-name="activity.name" @close="isSlotModalOpen = false" />

    <div class="mx-auto grid max-w-[1320px] gap-6 px-5 pt-6 pb-28 sm:px-8 sm:pt-8 lg:gap-8 lg:py-10 lg:pb-14 lg:pl-[104px] lg:pr-10 lg:grid-cols-[minmax(0,1fr)_260px] 2xl:max-w-[1600px] 2xl:gap-7 2xl:py-12 2xl:grid-cols-[minmax(0,1fr)_280px]">
      <!-- Back -->
      <NuxtLink
        to="/bookings"
        class="col-span-full -mb-2 inline-flex w-fit items-center gap-1.5 py-1.5 pr-3 text-sm font-semibold text-[#147c9e] no-underline transition hover:text-[#1a1a28]"
      >
        <PhCaretLeft :size="16" weight="bold" /> My bookings
      </NuxtLink>

      <main class="min-w-0">
        <article class="overflow-hidden bg-white shadow-[0_16px_42px_rgba(28,118,155,.08)]" style="border-radius: 20px 20px 64px 20px">
          <!-- Photo -->
          <div v-if="activity.image" class="relative h-56 w-full overflow-hidden bg-[#e8f9ff] sm:h-72">
            <ImageWithFallback :src="activity.image" :alt="activity.name" class="h-full w-full object-cover" />
            <span class="absolute left-4 top-4 rounded-brand-sm bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#147c9e] backdrop-blur">
              {{ activity.symbol || '🎨' }} {{ activity.category }}
            </span>
            <div class="absolute right-4 top-4">
              <span
                :class="[
                  'inline-flex items-center gap-1.5 rounded-brand-sm px-3 py-1.5 text-xs font-bold shadow-sm',
                  isConfirmed ? 'bg-[#ecfdf5] text-[#047857]' : 'bg-[#fffaeb] text-[#92590a]',
                ]"
              >
                <PhCheck v-if="isConfirmed" :size="13" weight="bold" />
                <PhClock v-else :size="13" weight="bold" />
                {{ isConfirmed ? 'Confirmed' : 'Awaiting confirmation' }}
              </span>
            </div>
          </div>

          <div class="p-6 sm:p-8">
            <div class="flex items-center justify-between gap-3">
              <p class="text-[11px] font-semibold uppercase tracking-[.14em] text-[#147c9e]">{{ activity.vendorName }}</p>
              <template v-if="!activity.image">
                <span
                  :class="[
                    'inline-flex items-center gap-1.5 rounded-brand-sm px-3 py-1.5 text-xs font-bold shadow-sm',
                    isConfirmed ? 'bg-[#ecfdf5] text-[#047857]' : 'bg-[#fffaeb] text-[#92590a]',
                  ]"
                >
                  <PhCheck v-if="isConfirmed" :size="13" weight="bold" />
                  <PhClock v-else :size="13" weight="bold" />
                  {{ isConfirmed ? 'Confirmed' : 'Awaiting confirmation' }}
                </span>
              </template>
            </div>
            <h1 class="mt-1 text-2xl font-extrabold leading-tight text-[#1a1a28] sm:text-3xl">{{ activity.name }}</h1>

            <!-- Key details -->
            <dl class="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-[#33c4f0]/12 py-5 sm:grid-cols-4">
              <div>
                <dt class="text-[10px] font-bold uppercase tracking-[.12em] text-[#8a93a0]">When</dt>
                <dd :class="['mt-1 text-sm font-semibold', activity.session ? 'text-[#1a1a28]' : 'text-[#92590a]']">
                  {{ activity.session ? activity.session.date : 'To be arranged' }}
                </dd>
                <dd v-if="activity.session" class="text-xs font-medium text-[#5b6472]">{{ activity.session.time }}</dd>
              </div>
              <div>
                <dt class="text-[10px] font-bold uppercase tracking-[.12em] text-[#8a93a0]">Duration</dt>
                <dd class="mt-1 text-sm font-semibold text-[#1a1a28]">{{ activity.duration }}</dd>
              </div>
              <div>
                <dt class="text-[10px] font-bold uppercase tracking-[.12em] text-[#8a93a0]">Location</dt>
                <dd class="mt-1 text-sm font-semibold text-[#1a1a28]">{{ activity.location }}</dd>
              </div>
              <div v-if="sub.planType === 'corporate'">
                <dt class="text-[10px] font-bold uppercase tracking-[.12em] text-[#8a93a0]">Team</dt>
                <dd class="mt-1 text-sm font-semibold text-[#1a1a28]">{{ capacity }} people</dd>
              </div>
            </dl>

            <!-- About -->
            <section class="mt-6">
              <h2 class="text-[11px] font-bold uppercase tracking-[.14em] text-[#147c9e]">About this experience</h2>
              <p class="mt-2 text-sm font-medium leading-6 text-[#414153]">{{ activity.description }}</p>
              <ul v-if="activity.highlights?.length" class="mt-4 grid gap-2 sm:grid-cols-2">
                <li v-for="(item, idx) in activity.highlights" :key="idx" class="flex items-start gap-2 text-sm font-medium text-[#414153]">
                  <PhCheck :size="15" weight="bold" class="mt-0.5 shrink-0 text-[#1aa8d6]" />
                  {{ item }}
                </li>
              </ul>
            </section>

            <!-- What to expect -->
            <section v-if="activity.whatToExpect?.length" class="mt-8 border-t border-[#33c4f0]/12 pt-6">
              <h2 class="text-[11px] font-bold uppercase tracking-[.14em] text-[#147c9e]">What to expect</h2>
              <div class="mt-3 space-y-2.5">
                <div v-for="(step, i) in activity.whatToExpect" :key="i" class="flex gap-4 rounded-brand bg-[#f8fdff] p-4">
                  <span
                    class="inline-flex h-8 min-w-[108px] shrink-0 items-center justify-center self-center rounded-brand-sm bg-[#33c4f0]/20 px-3 text-xs font-extrabold leading-none tabular-nums text-[#147c9e]"
                  >
                    {{ step.time }}
                  </span>
                  <div class="min-w-0">
                    <h3 class="text-sm font-semibold text-[#1a1a28]">{{ step.title }}</h3>
                    <p class="mt-0.5 text-xs font-medium text-[#5b6472]">{{ step.detail }}</p>
                  </div>
                </div>
              </div>
            </section>

            <!-- Good to know -->
            <section class="mt-8 border-t border-[#33c4f0]/12 pt-6">
              <h2 class="text-[11px] font-bold uppercase tracking-[.14em] text-[#147c9e]">Good to know</h2>
              <ul class="mt-2 space-y-1.5 text-sm font-medium text-[#414153]">
                <template v-if="activity.whatToBring?.length">
                  <li v-for="(item, idx) in activity.whatToBring" :key="idx" class="flex gap-2">
                    <span class="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#1aa8d6]" />{{ item }}
                  </li>
                </template>
                <li v-else class="flex gap-2"><span class="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#1aa8d6]" />All materials are supplied by the studio.</li>
                <li class="flex gap-2">
                  <span class="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#1aa8d6]" />Arrive 10 minutes early and show your booking or invite code at check-in.
                </li>
              </ul>
            </section>
          </div>
        </article>
      </main>

      <!-- Right: team + actions -->
      <aside class="min-w-0">
        <div class="sticky top-8 space-y-3">
          <div class="bg-white p-5 shadow-[0_16px_42px_rgba(28,118,155,.08)]" style="border-radius: 20px 20px 64px 20px">
            <template v-if="sub.planType === 'corporate'">
              <div class="flex items-baseline justify-between">
                <p class="text-[11px] font-semibold uppercase tracking-[.14em] text-[#147c9e]">Your team</p>
                <p class="text-sm text-[#5b6472]"><span class="font-semibold text-[#1a1a28]">{{ usedCount }}</span> of {{ capacity }} seats</p>
              </div>
              <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-[#e8f9ff]">
                <div class="h-full rounded-full bg-[#1aa8d6] transition-all" :style="{ width: `${percent}%` }" />
              </div>
              <p class="mt-2 text-xs font-medium text-[#5b6472]">{{ goingCount }} going · {{ pendingCount }} waiting for a reply</p>

              <ul v-if="invites.length" class="mt-4 max-h-[340px] space-y-1 overflow-y-auto">
                <li v-for="inv in invites" :key="inv.id" class="flex items-center gap-3 rounded-brand-sm py-2">
                  <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e8f9ff] text-xs font-extrabold text-[#147c9e]">
                    {{ inv.employeeName.substring(0, 2).toUpperCase() }}
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="block truncate text-sm font-semibold text-[#1a1a28]">{{ inv.employeeName }}</span>
                    <span class="block truncate text-[11px] text-[#717182]">{{ inv.department || inv.employeeEmail }}</span>
                  </span>
                  <span
                    :class="[
                      'flex shrink-0 items-center gap-1.5 text-xs font-medium',
                      inv.status === 'Going' ? 'text-[#059669]' : inv.status === 'Pending' ? 'text-[#92590a]' : 'text-[#be123c]',
                    ]"
                  >
                    <span
                      :class="[
                        'h-2 w-2 rounded-full',
                        inv.status === 'Going' ? 'bg-[#10b981]' : inv.status === 'Pending' ? 'bg-[#f59e0b]' : 'bg-[#e11d48]',
                      ]"
                    />
                    {{ inv.status === 'Going' ? 'Going' : inv.status === 'Pending' ? 'Pending' : 'Declined' }}
                  </span>
                </li>
              </ul>
              <p v-else class="mt-4 rounded-brand-sm border border-dashed border-[#1aa8d6]/25 px-3 py-4 text-center text-sm text-[#717182]">
                No one invited yet.
              </p>

              <HintTooltip :text="isConfirmed ? null : 'Invites open once the brand confirms.'" align="center" class="w-full">
                <button
                  type="button"
                  :disabled="!isConfirmed"
                  class="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-brand bg-[#1aa8d6] px-4 text-sm font-semibold text-white transition hover:bg-[#1592bb] disabled:cursor-not-allowed disabled:bg-[#eef2f5] disabled:text-[#a0a4b0]"
                  @click="isSlotModalOpen = true"
                >
                  <PhUsers :size="16" weight="bold" /> Invite team
                </button>
              </HintTooltip>
            </template>

            <template v-else>
              <p class="text-[11px] font-semibold uppercase tracking-[.14em] text-[#147c9e]">Your booking</p>
              <p class="mt-1 text-sm font-semibold text-[#1a1a28]">{{ activity.session ? activity.session.date : 'Date to be arranged' }}</p>
              <p v-if="activity.session" class="text-xs text-[#5b6472]">{{ activity.session.time }}</p>
            </template>
          </div>

          <button
            v-if="isBooked"
            type="button"
            class="w-full py-2 text-center text-xs font-medium text-[#717182] transition hover:text-[#e11d48]"
            @click="sub.requestUnselectActivity(actId)"
          >
            Cancel booking
          </button>
        </div>
      </aside>
    </div>
  </div>
</template>
