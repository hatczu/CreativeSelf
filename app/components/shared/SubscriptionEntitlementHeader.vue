<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    variant?: 'horizontal' | 'sidebar';
    showLogo?: boolean;
    hideCounters?: boolean;
    /** Sidebar look: 'vivid' blue gradient (default) or 'quiet' plain white card for pages where it is secondary. */
    tone?: 'vivid' | 'quiet';
  }>(),
  { variant: 'horizontal', showLogo: true, hideCounters: false, tone: 'vivid' },
);

defineSlots<{
  /** Content rendered right below the plan title (sidebar variant). */
  top?: () => unknown;
  /** Content rendered at the bottom of the card (sidebar variant). */
  default?: () => unknown;
}>();

const sub = useSubscription();

const brandCount = computed(() => sub.brandCount);
const brandNames = computed(() => sub.selectedBrands.map((b) => b.name).join(', '));
const activityCount = computed(() => sub.selectedActivities.length);
const remainingActivities = computed(() => sub.maxActivities - activityCount.value);

const VIVID_BG =
  'radial-gradient(270px circle at calc(100% + 30px) calc(100% + 30px), rgba(255,247,174,1) 0%, rgba(255,247,174,.6) 35%, rgba(255,247,174,.2) 65%, rgba(255,247,174,0) 100%), linear-gradient(150deg, #1a96d4 0%, #2fa3c8 50%, #3aa8b0 100%)';

/** Sidebar classes per tone. */
const t = computed(() =>
  props.tone === 'quiet'
    ? {
        card: 'text-[#1a1a28] shadow-[0_12px_36px_rgba(28,118,155,.07)]',
        bg: '#ffffff',
        label: 'text-[#147c9e]',
        text: 'text-[#1a1a28]',
        muted: 'text-[#5b6472]',
        accent: 'text-[#007cbe]',
        link: 'text-[#007cbe] hover:underline',
        box: 'bg-[#f2fbfe] hover:bg-[#e8f9ff]',
      }
    : {
        card: 'text-white [text-shadow:0_1px_2px_rgba(0,70,110,.28)] shadow-[0_16px_40px_rgba(26,150,212,.20)]',
        bg: VIVID_BG,
        label: 'text-white/95',
        text: 'text-white',
        muted: 'text-white',
        accent: 'text-[#fff7ae]',
        link: 'text-white/85 hover:text-white underline',
        box: 'border border-white/20 bg-[#005f94]/30 hover:bg-[#005f94]/40',
      },
);
</script>

<template>
  <div
    v-if="variant === 'sidebar'"
    :class="['sticky top-8 overflow-hidden p-4 sm:p-5', t.card]"
    :style="{ borderRadius: '20px 20px 64px 20px', background: t.bg }"
  >
    <div>
      <p :class="['text-[10px] font-bold uppercase tracking-[.14em]', t.label]">YOUR MONTHLY PLAN</p>
      <h2 :class="['mt-0.5 truncate text-sm sm:text-base font-extrabold', t.text]">{{ sub.planName }}</h2>
    </div>

    <!-- Top slot (for top-positioned navigation tabs) -->
    <slot name="top" />

    <!-- Compact stacked metric cards -->
    <div v-if="!hideCounters" class="mt-3.5 space-y-2.5">
      <div :class="['rounded-brand-sm p-3 transition', t.box]">
        <p :class="['text-[9px] font-bold uppercase tracking-wider', t.label]">BRANDS</p>
        <p :class="['mt-0.5 text-lg font-black', t.text]">{{ brandCount }} / {{ sub.maxBrands }}</p>
        <p v-if="brandCount" :class="['mt-0.5 truncate text-[10px] font-semibold', t.accent]" :title="brandNames">
          {{ brandNames }}
        </p>
      </div>

      <div :class="['rounded-brand-sm p-3 transition', t.box]">
        <p :class="['text-[9px] font-bold uppercase tracking-wider', t.label]">ACTIVITIES</p>
        <p :class="['mt-0.5 text-lg font-black', t.text]">{{ activityCount }} / {{ sub.maxActivities }}</p>
        <p :class="['mt-0.5 truncate text-[10px]', t.muted]">
          {{ remainingActivities > 0 ? `${remainingActivities} remaining this month` : 'Limit reached' }}
        </p>
      </div>

      <div v-if="sub.planType === 'corporate'" :class="['rounded-brand-sm p-3 transition', t.box]">
        <p :class="['text-[9px] font-bold uppercase tracking-wider', t.label]">EMPLOYEE SLOTS</p>
        <p :class="['mt-0.5 text-lg font-black', t.text]">{{ sub.employeeSlotsPerActivity }}</p>
        <p :class="['mt-0.5 text-[10px]', t.muted]">Slots per activity</p>
      </div>
    </div>

    <p :class="['mt-3.5 pr-10 text-[11px] sm:text-xs leading-relaxed font-medium', t.muted]">
      Choose a service brand, then build a month of restorative experiences.
    </p>

    <!-- Default slot for page-specific navigation tabs -->
    <slot />
  </div>

  <!-- Horizontal variant -->
  <section
    v-else
    class="overflow-hidden border border-white/70 p-5 text-[#1a1a28] shadow-[0_16px_42px_rgba(0,124,190,.10)]"
    style="border-radius: 20px 20px 64px 20px; background: linear-gradient(120deg, #dff0fa 0%, #e9f6f1 55%, #fff9d9 100%)"
  >
    <!-- Top Title Line -->
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-xs font-bold uppercase tracking-[.16em] text-[#147c9e]">YOUR CREATIVE PLAN</p>
        <div class="mt-1 flex items-center gap-2">
          <h2 class="text-xl font-extrabold text-[#1a1a28]">{{ sub.planName }}</h2>
          <span class="rounded-brand-sm bg-[#1aa8d6] px-2.5 py-1 text-[10px] font-extrabold text-white">Active</span>
        </div>
      </div>

      <p class="text-xs font-semibold text-[#5b6472]">Your plan renews on 31 Aug.</p>
    </div>

    <!-- 3-Column Inner Card Grid -->
    <div class="mt-5 grid gap-3 sm:grid-cols-3">
      <!-- Card 1: Subscribed Brands -->
      <div class="rounded-[20px_20px_48px_20px] border border-white bg-white/80 p-4 shadow-[0_6px_18px_rgba(28,118,155,.06)] transition hover:bg-white">
        <div class="flex items-center justify-between">
          <p class="text-2xl font-extrabold text-[#1aa8d6]">{{ brandCount }} / {{ sub.maxBrands }}</p>
        </div>
        <p class="mt-1 text-xs font-bold text-[#1a1a28]">Subscribed Service Brands</p>
        <p class="mt-1 truncate text-[11px] font-semibold text-[#5b6472]" :title="brandNames">
          {{ brandCount ? brandNames : 'Pick a brand to start' }}
        </p>
      </div>

      <!-- Card 2: Services Remaining -->
      <div class="rounded-[20px_20px_48px_20px] border border-white bg-white/80 p-4 shadow-[0_6px_18px_rgba(28,118,155,.06)] transition hover:bg-white">
        <p class="text-2xl font-extrabold text-[#d6336c]">{{ remainingActivities }}</p>
        <p class="mt-1 text-xs font-bold text-[#1a1a28]">Services remaining</p>
        <p class="mt-1 text-[11px] text-[#717182]">{{ activityCount }} of {{ sub.maxActivities }} activities selected this month</p>
      </div>

      <!-- Card 3: Employee Slots / Selected Activities -->
      <div
        v-if="sub.planType === 'corporate'"
        class="rounded-[20px_20px_48px_20px] border border-white bg-white/80 p-4 shadow-[0_6px_18px_rgba(28,118,155,.06)] transition hover:bg-white"
      >
        <p class="text-2xl font-extrabold text-[#7c4dff]">{{ sub.employeeSlotsPerActivity }}</p>
        <p class="mt-1 text-xs font-bold text-[#1a1a28]">Employee slots per activity</p>
        <p class="mt-1 text-[11px] text-[#717182]">Corporate team allocation</p>
      </div>
      <div v-else class="rounded-[20px_20px_48px_20px] border border-white bg-white/80 p-4 shadow-[0_6px_18px_rgba(28,118,155,.06)] transition hover:bg-white">
        <div class="flex -space-x-2">
          <span class="grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-[#ef4444]/70 text-xs">🎨</span>
          <span class="grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-[#10b981]/70 text-xs">🧘</span>
        </div>
        <p class="mt-2 text-xs font-bold text-[#1a1a28]">Selected activities</p>
        <p class="mt-1 text-[11px] text-[#717182] truncate">
          {{ sub.selectedActivities.map((a) => a.name).join(', ') || 'No activities selected yet' }}
        </p>
      </div>
    </div>
  </section>
</template>
