<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  PhCheck,
  PhCaretLeft,
  PhClock,
  PhHeart,
  PhMapPin,
  PhShareNetwork,
  PhStar,
  PhUsers,
  PhCalendarBlank,
} from '@phosphor-icons/vue';
import { mockActivities, mockVendors } from '~/data/subscriptionData';
import type { ActivityItem } from '~/types/subscription';

const route = useRoute();
const sub = useSubscription();

const activity = computed(() => mockActivities.find((a) => a.id === route.params.serviceId) || mockActivities[0]!);
const vendor = computed(() => mockVendors.find((v) => v.id === activity.value.vendorId) || mockVendors[0]!);

const selected = computed(() => sub.isActivitySelected(activity.value.id));
/** Can't pick this service: its brand isn't in the plan, or no activities are left this month. */
const isLimitReached = computed(() => sub.selectBlockReason(activity.value.vendorId) !== null);

const selectedSlot = ref<string | null>(null);
/** Session and team size saved when this service was added. */
const pickedSession = computed(() => sub.selectedActivities.find((x) => x.id === activity.value.id)?.session ?? null);
const pickedTeamSize = computed(() => sub.selectedActivities.find((x) => x.id === activity.value.id)?.teamSize);
/** Seats to fill with invites: the booked team size, else the plan's seats per activity. */
const teamSeats = computed(() => pickedTeamSize.value ?? sub.employeeSlotsPerActivity);
watch(activity, (a) => (selectedSlot.value = a.schedule.find((x) => x.seatsLeft > 0)?.id || null), { immediate: true });
const isSlotModalOpen = ref(false);

const assignedInvites = computed(() => sub.getInvitesForActivity(activity.value.id));

const handleSelectToggle = () => {
  const a = activity.value;
  if (selected.value) {
    sub.requestUnselectActivity(a.id);
    return;
  }

  const activityItem: ActivityItem = {
    id: a.id,
    name: a.name,
    vendorId: a.vendorId,
    vendorName: a.vendorName,
    category: a.category,
    duration: a.duration,
    location: a.location,
    description: a.description,
    color: a.color,
    symbol: a.symbol,
    image: a.image,
  };

  // Always confirms in a pop-up, where the session (preselected from this page) and team size are set.
  sub.requestSelectActivity(activityItem, { sessionId: selectedSlot.value ?? undefined });
};
</script>

<template>
  <div class="min-h-screen bg-[#f7fcff] text-[#1a1a28]" style="font-family: 'Century Gothic', CenturyGothic, AppleGothic, sans-serif">
    <ActivityLimitModal />
    <EmployeeSlotManagerModal
      :is-open="isSlotModalOpen"
      :activity-id="activity.id"
      :activity-name="activity.name"
      @close="isSlotModalOpen = false"
    />

    <UniversalSidebar />

    <!-- Main Grid Layout -->
    <div class="mx-auto grid max-w-[1320px] gap-6 px-5 pt-6 pb-28 sm:px-8 sm:pt-8 lg:gap-8 lg:py-10 lg:pb-14 lg:pl-[104px] lg:pr-10 lg:grid-cols-[minmax(0,1fr)_260px] 2xl:max-w-[1600px] 2xl:gap-7 2xl:py-12 2xl:grid-cols-[minmax(0,1fr)_280px]">
      <main class="min-w-0">
        <!-- Back Navigation -->
        <div class="mb-4 flex items-center justify-between">
          <NuxtLink :to="`/discover/providers/${vendor.id}`" class="inline-flex items-center gap-1 text-xs font-bold text-[#147c9e] hover:underline">
            <PhCaretLeft :size="16" /> Back to {{ vendor.name }}
          </NuxtLink>
        </div>

        <!-- Hero Banner Section with Photo -->
        <div class="overflow-hidden bg-white shadow-[0_16px_42px_rgba(28,118,155,.08)]" style="border-radius: 20px 20px 64px 20px">
          <!-- Visual Hero Header Photo -->
          <div class="relative h-64 w-full overflow-hidden bg-gray-100 sm:h-80">
            <ImageWithFallback :src="activity.image" :alt="activity.name" class="h-full w-full object-cover" />
            <div class="absolute inset-0 bg-gradient-to-t from-[#1a1a28] via-[#1a1a28]/40 to-transparent"></div>

            <div class="absolute left-6 bottom-6 right-6 z-10 flex flex-wrap items-end justify-between gap-4 text-white">
              <div>
                <span class="inline-block rounded-brand-sm bg-white/20 px-3.5 py-1 text-xs font-extrabold text-white backdrop-blur">
                  Included in your {{ sub.planName }} subscription
                </span>
                <h1 class="mt-2 text-3xl font-extrabold leading-tight text-white sm:text-4xl">{{ activity.name }}</h1>
                <p class="mt-1 text-sm font-bold text-white/90">By {{ activity.vendorName }}</p>
              </div>

              <div class="grid h-16 w-16 place-items-center bg-white/20 text-3xl backdrop-blur" style="border-radius: 18px 18px 32px 18px">{{ activity.symbol }}</div>
            </div>
          </div>

          <!-- Quick Meta Info -->
          <div class="flex flex-wrap items-center justify-between gap-4 p-6 border-b border-[#33c4f0]/15">
            <div class="flex flex-wrap items-center gap-5 text-xs font-bold text-[#717182]">
              <span class="flex items-center gap-1.5 text-[#1a1a28]">
                <PhClock :size="16" class="text-[#33c4f0]" /> {{ activity.duration }}
              </span>
              <span class="flex items-center gap-1.5 text-[#1a1a28]">
                <PhMapPin :size="16" class="text-[#33c4f0]" /> {{ activity.location }}
              </span>
              <span class="flex items-center gap-1 text-amber-500 font-extrabold">
                <PhStar :size="16" weight="fill" class="text-amber-400" />
                {{ activity.rating }} <span class="text-[#717182]">({{ activity.reviewsCount }} reviews)</span>
              </span>
            </div>

            <div class="flex items-center gap-2">
              <button type="button" title="Share" class="grid h-9 w-9 place-items-center rounded-brand-sm bg-[#e8f9ff] text-[#147c9e]">
                <PhShareNetwork :size="16" />
              </button>
              <button type="button" title="Save" class="grid h-9 w-9 place-items-center rounded-brand-sm bg-[#e8f9ff] text-[#147c9e]">
                <PhHeart :size="16" />
              </button>
            </div>
          </div>

          <!-- Service Details Content -->
          <div class="p-6 space-y-8">
            <!-- Description -->
            <section>
              <h2 class="text-lg font-extrabold text-[#1a1a28]">About this Activity</h2>
              <p class="mt-3 text-sm leading-7 text-[#414153]">{{ activity.description }}</p>

              <!-- Corporate: invite the team, once this service is booked -->
              <div
                v-if="sub.planType === 'corporate' && selected"
                class="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-brand border border-[#1aa8d6]/15 bg-[#f2fbfe] p-5"
              >
                <div>
                  <p class="text-[11px] font-semibold uppercase tracking-[.14em] text-[#147c9e]">Invite your team</p>
                  <h4 class="mt-0.5 text-base font-extrabold text-[#1a1a28]">{{ assignedInvites.length }} of {{ teamSeats }} seats filled</h4>
                  <p class="mt-1 text-xs text-[#5b6472]">
                    Send invite codes to the people joining<template v-if="pickedSession"> on {{ pickedSession.date }}</template>.
                  </p>
                </div>
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 rounded-brand bg-[#1aa8d6] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1592bb]"
                  @click="isSlotModalOpen = true"
                >
                  <PhUsers :size="15" weight="bold" />
                  Invite team
                </button>
              </div>

              <!-- Highlights -->
              <div class="mt-5 rounded-brand bg-[#f8fdff] border border-[#33c4f0]/20 p-5">
                <h3 class="text-xs font-extrabold uppercase tracking-[.14em] text-[#33c4f0]">Activity Highlights</h3>
                <ul class="mt-3 space-y-2 text-xs font-bold text-[#1a1a28]">
                  <li v-for="(h, idx) in activity.highlights" :key="idx" class="flex items-center gap-2">
                    <PhCheck :size="14" class="text-[#10b981] shrink-0" />
                    <span>{{ h }}</span>
                  </li>
                </ul>
              </div>
            </section>

            <!-- What's Included -->
            <section class="border-t border-[#33c4f0]/15 pt-6">
              <h2 class="text-lg font-extrabold text-[#1a1a28]">What's Included</h2>
              <div class="mt-4 grid gap-3 sm:grid-cols-2">
                <div
                  v-for="(item, idx) in activity.included"
                  :key="idx"
                  class="flex items-center gap-3 rounded-brand-sm border border-[#33c4f0]/15 bg-white p-3.5 text-xs font-bold text-[#1a1a28]"
                >
                  <div class="grid h-7 w-7 place-items-center rounded-full bg-[#10b981]/15 text-[#10b981]">
                    <PhCheck :size="14" />
                  </div>
                  <span>{{ item }}</span>
                </div>
              </div>
            </section>

            <!-- Agenda / What to Expect -->
            <section class="border-t border-[#33c4f0]/15 pt-6">
              <h2 class="text-lg font-extrabold text-[#1a1a28]">What to Expect</h2>
              <div class="mt-4 space-y-4">
                <div v-for="(agenda, idx) in activity.whatToExpect" :key="idx" class="flex gap-4 rounded-brand bg-[#f8fdff] p-4 border border-[#33c4f0]/15">
                  <span class="inline-flex h-8 min-w-[108px] shrink-0 items-center justify-center self-center rounded-brand-sm bg-[#33c4f0]/20 px-3 text-xs font-extrabold leading-none text-[#147c9e] tabular-nums">{{ agenda.time }}</span>
                  <div>
                    <h4 class="text-sm font-extrabold text-[#1a1a28]">{{ agenda.title }}</h4>
                    <p class="mt-1 text-xs text-[#717182]">{{ agenda.detail }}</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <!-- Right Sticky Sidebar -->
      <aside class="min-w-0">
        <div class="sticky top-8 space-y-6">
          <div class="overflow-hidden bg-white shadow-[0_16px_42px_rgba(28,118,155,.08)]" style="border-radius: 20px 20px 64px 20px">
            <!-- When: pick a session (hidden once this service is booked) -->
            <div v-if="!selected" class="px-5 pt-5">
              <p class="text-[11px] font-semibold uppercase tracking-[.14em] text-[#147c9e]">Pick a date</p>
              <SessionCalendar v-if="activity.schedule.length" v-model="selectedSlot" :sessions="activity.schedule" />
              <p v-else class="mt-2 rounded-brand-sm bg-[#f2fbfe] px-3 py-2.5 text-[11px] text-[#5b6472]">
                {{ activity.vendorName }} will arrange a date with you after you add it.
              </p>
            </div>
            <div v-else-if="pickedSession" class="px-5 pt-5">
              <p class="text-[11px] font-semibold uppercase tracking-[.12em] text-[#147c9e]">Booked</p>
              <p class="mt-1 text-sm font-semibold text-[#1a1a28]">{{ pickedSession.date }}</p>
              <p class="text-xs text-[#5b6472]">
                {{ pickedSession.time }}<template v-if="pickedTeamSize"> · {{ pickedTeamSize }} people</template>
              </p>
            </div>

            <!-- Actions -->
            <div class="space-y-2.5 px-5 pb-6 pt-5">
              <template v-if="selected">
                <button
                  type="button"
                  class="flex h-11 w-full items-center justify-center gap-2 rounded-brand bg-[#1aa8d6] text-sm font-semibold text-white transition hover:bg-[#1592bb]"
                  @click="navigateTo('/bookings')"
                >
                  <PhCalendarBlank :size="16" weight="bold" /> View my bookings
                </button>
                <button
                  type="button"
                  class="w-full py-1.5 text-center text-xs font-medium text-[#717182] transition hover:text-[#e11d48]"
                  @click="handleSelectToggle"
                >
                  Cancel booking
                </button>
              </template>
              <template v-else-if="isLimitReached">
                <HintTooltip :text="sub.selectBlockReason(activity.vendorId)" align="center" class="w-full">
                  <button
                    type="button"
                    disabled
                    class="h-11 w-full cursor-not-allowed rounded-brand bg-[#eef2f5] text-sm font-semibold text-[#a0a4b0]"
                  >
                    {{ sub.isBrandSelected(activity.vendorId) ? 'No activities left' : 'Add this brand first' }}
                  </button>
                </HintTooltip>
                <button
                  type="button"
                  class="flex h-10 w-full items-center justify-center rounded-brand border border-[#d9e6ea] text-xs font-semibold text-[#414153] transition hover:border-[#1aa8d6] hover:text-[#147c9e]"
                  @click="navigateTo(sub.isBrandSelected(activity.vendorId) ? '/bookings' : `/discover/providers/${activity.vendorId}`)"
                >
                  {{ sub.isBrandSelected(activity.vendorId) ? 'View my bookings' : `Go to ${activity.vendorName}` }}
                </button>
              </template>
              <button
                v-else
                type="button"
                class="flex h-11 w-full items-center justify-center gap-2 rounded-brand bg-[#1aa8d6] text-sm font-semibold text-white shadow-[0_10px_24px_rgba(26,168,214,.25)] transition hover:bg-[#1592bb]"
                @click="handleSelectToggle"
              >
                Book session
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>
