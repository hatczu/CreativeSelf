<script setup lang="ts">
import { computed } from 'vue';
import { PhCaretRight, PhPlus, PhX } from '@phosphor-icons/vue';

/**
 * Plan summary: brands picked (of the plan's limit) and the shared monthly activities.
 * `currentBrandId` highlights the brand being viewed and shows "Remove brand from plan" for it.
 * `compact` shows just the two counts with bars and a bookings link.
 */
const props = defineProps<{
  currentBrandId?: string;
  /** Counts and bars only (no brand tags or activity list), for pages where the plan is secondary. */
  compact?: boolean;
}>();

const sub = useSubscription();

/** Activities to list: only the viewed brand's when on a brand page, otherwise all of them. */
const listedActivities = computed(() =>
  props.currentBrandId ? sub.activitiesForBrand(props.currentBrandId) : sub.selectedActivities,
);
const viewedBrandName = computed(() => sub.selectedBrands.find((b) => b.id === props.currentBrandId)?.name);
</script>

<template>
  <div class="overflow-hidden bg-white p-6 shadow-[0_12px_36px_rgba(28,118,155,.07)]" style="border-radius: 20px 20px 64px 20px">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="text-[11px] font-extrabold uppercase tracking-[.14em] text-[#147c9e]">Your plan</p>
        <h3 class="mt-0.5 text-lg font-extrabold leading-tight text-[#1a1a28]">{{ sub.planName }}</h3>
      </div>
      <span class="mt-1 shrink-0 rounded-brand-sm bg-[#e8f9ff] px-2 py-1 text-[10px] font-extrabold text-[#147c9e]">Active</span>
    </div>

    <!-- Compact: two progress rings, brand stack and a link -->
    <div v-if="compact" class="mt-5 border-t border-[#33c4f0]/12 pt-5">
      <div class="grid grid-cols-2 gap-2.5">
        <div
          v-for="ring in [
            { label: 'Brands', used: sub.brandCount, max: sub.maxBrands, color: '#1aa8d6', track: '#e8f9ff' },
            { label: 'Activities', used: sub.selectedActivities.length, max: sub.maxActivities, color: '#7c4dff', track: '#f1edff' },
          ]"
          :key="ring.label"
          class="flex flex-col items-center px-2 py-4 text-center"
          :style="{ background: ring.track, borderRadius: '14px 14px 28px 14px' }"
        >
          <div class="relative h-20 w-20">
            <svg viewBox="0 0 36 36" class="h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="#ffffff" stroke-width="3.5" />
              <circle
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                :stroke="ring.color"
                stroke-width="3.5"
                stroke-linecap="round"
                :stroke-dasharray="`${(Math.min(ring.used / ring.max, 1) * 97.4).toFixed(1)} 97.4`"
                class="transition-all duration-500"
              />
            </svg>
            <span class="absolute inset-0 flex items-center justify-center">
              <span class="text-xl font-extrabold leading-none text-[#1a1a28]">
                {{ ring.used }}<span class="text-xs font-semibold text-[#717182]">/{{ ring.max }}</span>
              </span>
            </span>
          </div>
          <p class="mt-2 text-xs font-semibold text-[#1a1a28]">{{ ring.label }}</p>
          <p class="text-[11px] text-[#5b6472]">
            {{ ring.max - ring.used > 0 ? `${ring.max - ring.used} left` : 'All used' }}
          </p>
        </div>
      </div>

      <div class="mt-4 flex items-center justify-between gap-2">
        <div v-if="sub.brandCount" class="flex -space-x-1.5" :title="sub.selectedBrands.map((b) => b.name).join(', ')">
          <NuxtLink
            v-for="b in sub.selectedBrands"
            :key="b.id"
            :to="`/discover/providers/${b.id}`"
            :title="b.name"
            :aria-label="b.name"
            class="grid h-7 w-7 place-items-center rounded-brand-sm border-2 border-white bg-[#f2fbfe] text-sm no-underline shadow-sm transition hover:z-10 hover:-translate-y-0.5"
          >
            {{ b.avatar || '✦' }}
          </NuxtLink>
        </div>
        <span v-else class="text-[11px] text-[#717182]">No brands yet</span>
        <NuxtLink to="/bookings" class="shrink-0 text-xs font-semibold text-[#147c9e] no-underline hover:underline">
          My bookings →
        </NuxtLink>
      </div>
    </div>

    <template v-else>
    <!-- Brands -->
    <div class="mt-5 border-t border-[#33c4f0]/12 pt-5">
      <div class="flex items-baseline justify-between">
        <p class="text-[10px] font-bold uppercase tracking-[.12em] text-[#717182]">Brands</p>
        <p class="text-[11px] font-semibold text-[#5b6472]">{{ sub.brandCount }} of {{ sub.maxBrands }}</p>
      </div>
      <div class="mt-3 space-y-2">
        <NuxtLink
          v-for="b in sub.selectedBrands"
          :key="b.id"
          :to="`/discover/providers/${b.id}`"
          :aria-current="b.id === currentBrandId ? 'page' : undefined"
          :class="[
            'group flex items-center gap-3 rounded-brand-sm border p-2.5 pr-3 no-underline transition',
            b.id === currentBrandId
              ? 'border-[#1aa8d6]/40 bg-[#e8f9ff]'
              : 'border-transparent bg-[#f7fbfd] hover:border-[#1aa8d6]/25 hover:bg-white hover:shadow-[0_4px_12px_rgba(28,118,155,.08)]',
          ]"
        >
          <span class="grid h-8 w-8 shrink-0 place-items-center rounded-brand-sm bg-white text-base shadow-sm">{{ b.avatar || '✦' }}</span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-xs font-semibold leading-4 text-[#1a1a28] group-hover:text-[#147c9e]">{{ b.name }}</span>
            <span class="block text-[10px] leading-3 text-[#717182]">
              {{ sub.activitiesForBrand(b.id).length ? `${sub.activitiesForBrand(b.id).length} picked` : 'Nothing picked yet' }}
            </span>
          </span>
          <PhCaretRight :size="13" class="shrink-0 text-[#a0a4b0] transition group-hover:translate-x-0.5 group-hover:text-[#147c9e]" />
        </NuxtLink>
        <NuxtLink
          v-for="n in Math.max(sub.maxBrands - sub.brandCount, 0)"
          :key="`empty-${n}`"
          to="/discover/services"
          class="group flex items-center gap-3 rounded-brand-sm border border-dashed border-[#1aa8d6]/25 p-2.5 pr-3 no-underline transition hover:border-[#1aa8d6]/60 hover:bg-[#f7fbfd]"
        >
          <span class="grid h-8 w-8 shrink-0 place-items-center rounded-brand-sm bg-[#f2fbfe] text-[#1aa8d6]">
            <PhPlus :size="14" weight="bold" />
          </span>
          <span class="flex-1 text-xs font-medium text-[#717182] group-hover:text-[#147c9e]">Add a brand</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Activities (shared across brands) -->
    <div class="mt-5">
      <div class="flex items-baseline justify-between">
        <p class="text-[10px] font-bold uppercase tracking-[.12em] text-[#717182]">Activities this month</p>
        <p class="text-[11px] font-semibold text-[#5b6472]">{{ sub.selectedActivities.length }} of {{ sub.maxActivities }}</p>
      </div>
      <div class="mt-2 flex gap-1" :aria-label="`${sub.selectedActivities.length} of ${sub.maxActivities} activities used`">
        <span
          v-for="n in sub.maxActivities"
          :key="n"
          :class="['h-1.5 flex-1 rounded-full', n <= sub.selectedActivities.length ? 'bg-[#1aa8d6]' : 'bg-[#e8f9ff]']"
        />
      </div>

      <p v-if="currentBrandId && viewedBrandName" class="mt-4 text-[11px] font-semibold text-[#5b6472]">From {{ viewedBrandName }}</p>
      <ul v-if="listedActivities.length" :class="['space-y-2', currentBrandId && viewedBrandName ? 'mt-2' : 'mt-4']">
        <li
          v-for="act in listedActivities"
          :key="act.id"
          class="group relative rounded-brand-sm transition hover:bg-[#f2fbfe]"
        >
          <NuxtLink
            :to="`/bookings/${act.id}`"
            :title="`Open booking details for ${act.name}`"
            class="flex items-center gap-3 rounded-brand-sm p-1.5 pr-8 no-underline"
          >
          <div class="h-10 w-10 shrink-0 overflow-hidden bg-[#e8f9ff]" style="border-radius: 8px 8px 16px 8px">
            <ImageWithFallback v-if="act.image" :src="act.image" :alt="act.name" class="h-full w-full object-cover" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="line-clamp-2 text-xs font-semibold leading-4 text-[#1a1a28] transition group-hover:text-[#147c9e]">{{ act.name }}</p>
            <p class="mt-0.5 truncate text-[10px] text-[#717182]"><template v-if="!currentBrandId">{{ act.vendorName }}<template v-if="act.session"> · </template></template><template v-if="act.session">{{ act.session.date.replace(/^\w+day, /, '') }}</template><template v-else-if="currentBrandId">Date to be arranged</template></p>
          </div>
          </NuxtLink>
          <button
            type="button"
            :aria-label="`Remove ${act.name}`"
            title="Remove"
            class="absolute right-1.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-brand-sm text-[#a0a4b0] opacity-60 transition hover:bg-white hover:text-[#e11d48] focus:opacity-100 group-hover:opacity-100"
            @click="sub.requestUnselectActivity(act.id)"
          >
            <PhX :size="12" weight="bold" />
          </button>
        </li>
      </ul>
      <p v-else class="mt-3 text-xs text-[#717182]">
        {{ currentBrandId ? 'Nothing picked from this brand yet.' : 'No activities picked yet.' }}
      </p>
    </div>

    <NuxtLink
      v-if="sub.selectedActivities.length"
      to="/bookings"
      class="mt-5 flex h-10 w-full items-center justify-center rounded-brand border border-[#d9e6ea] text-xs font-bold text-[#414153] no-underline transition hover:border-[#1aa8d6] hover:text-[#147c9e]"
    >
      View my bookings
    </NuxtLink>
    <button
      v-if="currentBrandId && sub.isBrandSelected(currentBrandId)"
      type="button"
      class="mt-2 w-full text-center text-[11px] font-medium text-[#717182] transition hover:text-[#e11d48]"
      @click="sub.removeBrand(currentBrandId!)"
    >
      Remove brand from plan
    </button>
    </template>
  </div>
</template>
