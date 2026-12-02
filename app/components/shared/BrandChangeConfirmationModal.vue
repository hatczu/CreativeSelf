<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { PhArrowRight, PhCheck, PhInfo, PhMinus, PhPlus, PhUsers, PhX } from '@phosphor-icons/vue';
import { mockActivities } from '~/data/subscriptionData';

/**
 * Plan confirmation pop-up, mounted once in app.vue. Modes (see BrandModalState):
 * - add: confirm adding a brand to the plan.
 * - service: confirm picking a service from a brand already in the plan.
 * - remove: removing a brand that still has activities.
 */
const sub = useSubscription();

const modal = computed(() => sub.brandModal);

const removing = computed(() => {
  const m = modal.value;
  return m?.mode === 'remove' ? (sub.selectedBrands.find((b) => b.id === m.brandId) ?? null) : null;
});
const service = computed(() => (modal.value?.mode === 'service' ? modal.value.activity : null));
const unselecting = computed(() => (modal.value?.mode === 'unselect' ? modal.value.activity : null));
/** Team invites already sent for the service being removed. */
const unselectInvites = computed(() => (unselecting.value ? sub.getInvitesForActivity(unselecting.value.id).length : 0));
/** Removing something (brand or service): warning styling. */
const isDestructive = computed(() => modal.value?.mode === 'remove' || modal.value?.mode === 'unselect');
const adding = computed(() => (modal.value?.mode === 'add' ? modal.value.incoming : null));

/** Activities that will be cleared by confirming a removal. */
const clearedActivities = computed(() => (removing.value ? sub.activitiesForBrand(removing.value.id) : []));

const activityLabel = (n: number) => (n === 1 ? '1 activity' : `${n} activities`);

const confirmLabel = computed(() => {
  const m = modal.value;
  if (!m) return '';
  if (m.mode === 'add') return 'Add to plan';
  if (m.mode === 'service') return 'Book session';
  if (m.mode === 'unselect') return 'Cancel booking';
  return 'Remove brand';
});

// --- Service: when and how many ---
const isCorporate = computed(() => sub.planType === 'corporate');
/** Sessions offered for the service being added (from the catalogue). */
const sessions = computed(() => (service.value ? (mockActivities.find((a) => a.id === service.value!.id)?.schedule ?? []) : []));
const sessionId = ref<string | null>(null);
/** Show the full calendar, or just a summary when the session was already picked on the page. */
const showCalendar = ref(true);
const teamSize = ref(1);
const chosenSession = computed(() => sessions.value.find((x) => x.id === sessionId.value) ?? null);
/** Most people allowed: the plan's seats per activity, capped by seats left in the session. */
const maxTeam = computed(() => Math.max(1, Math.min(sub.employeeSlotsPerActivity, chosenSession.value?.seatsLeft ?? sub.employeeSlotsPerActivity)));

watch(modal, (m) => {
  if (m?.mode !== 'service') return;
  const open = sessions.value.filter((x) => x.seatsLeft > 0);
  const pre = open.find((x) => x.id === m.preselectSessionId);
  sessionId.value = pre?.id ?? open[0]?.id ?? null;
  showCalendar.value = !pre;
  teamSize.value = Math.min(5, maxTeam.value);
});
watch(maxTeam, (max) => {
  if (teamSize.value > max) teamSize.value = max;
});

const needsSession = computed(() => modal.value?.mode === 'service' && sessions.value.length > 0 && !chosenSession.value);

const confirm = () => {
  if (modal.value?.mode === 'service') {
    const x = chosenSession.value;
    sub.confirmBrandModal({
      session: x ? { id: x.id, date: x.date, time: x.time } : undefined,
      teamSize: isCorporate.value ? teamSize.value : undefined,
    });
    return;
  }
  sub.confirmBrandModal();
};
</script>

<template>
  <AnimatePresence>
    <div
      v-if="modal"
      class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6"
      :style="{ background: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plan-modal-title"
      @click.self="sub.cancelBrandModal()"
    >
      <Motion
        :initial="{ opacity: 0, scale: 0.95, y: 20 }"
        :animate="{ opacity: 1, scale: 1, y: 0 }"
        :exit="{ opacity: 0, scale: 0.95, y: 20 }"
        class="relative my-8 w-full max-w-xl overflow-hidden bg-white shadow-[0_30px_80px_rgba(0,60,100,.25)]"
        :style="{ borderRadius: '28px 28px 72px 28px' }"
      >
        <button
          type="button"
          aria-label="Close"
          class="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-brand-sm bg-white/70 text-[#5b6472] backdrop-blur transition hover:bg-white hover:text-[#1a1a28]"
          @click="sub.cancelBrandModal()"
        >
          <PhX :size="18" />
        </button>

        <!-- SERVICE: photo header -->
        <div v-if="modal.mode === 'service' && service" class="relative h-40 bg-[#e8f9ff]">
          <ImageWithFallback v-if="service.image" :src="service.image" :alt="service.name" class="h-full w-full object-cover" />
        </div>

        <!-- Header text -->
        <div
          :class="['px-6 sm:px-8', modal.mode === 'service' ? 'pt-5' : 'pb-5 pt-8']"
          :style="modal.mode === 'service' ? undefined : { background: 'linear-gradient(160deg, #dff0fa 0%, #e9f6f1 55%, #fff9d9 100%)' }"
        >
          <!-- add brand -->
          <template v-if="adding">
            <div class="flex items-center gap-3">
              <span class="grid h-12 w-12 shrink-0 place-items-center bg-white text-2xl shadow-sm" style="border-radius: 14px 14px 26px 14px">
                {{ adding.avatar || '✨' }}
              </span>
              <div class="min-w-0 pr-8">
                <p class="text-[11px] font-semibold uppercase tracking-[.14em] text-[#147c9e]">Add a brand</p>
                <h3 id="plan-modal-title" class="text-lg font-extrabold leading-snug text-[#1a1a28]">{{ adding.name }}</h3>
              </div>
            </div>
            <p v-if="adding.specialty" class="mt-3 text-sm leading-6 text-[#4b5560]">{{ adding.specialty }}</p>
          </template>

          <!-- service -->
          <template v-else-if="modal.mode === 'service' && service">
            <p class="text-[11px] font-semibold uppercase tracking-[.14em] text-[#147c9e]">{{ service.vendorName }}</p>
            <h3 id="plan-modal-title" class="mt-0.5 text-lg font-extrabold leading-snug text-[#1a1a28]">{{ service.name }}</h3>
            <p class="mt-1 text-xs text-[#717182]">{{ service.duration }}<template v-if="service.location"> · {{ service.location }}</template></p>
          </template>

          <!-- unselect service -->
          <template v-else-if="unselecting">
            <div class="flex items-center gap-3 pr-8">
              <div class="h-12 w-12 shrink-0 overflow-hidden bg-white shadow-sm" style="border-radius: 12px 12px 22px 12px">
                <ImageWithFallback v-if="unselecting.image" :src="unselecting.image" :alt="unselecting.name" class="h-full w-full object-cover" />
              </div>
              <div class="min-w-0">
                <p class="text-[11px] font-semibold uppercase tracking-[.14em] text-[#b4235a]">Cancel booking</p>
                <h3 id="plan-modal-title" class="text-lg font-extrabold leading-snug text-[#1a1a28]">{{ unselecting.name }}</h3>
              </div>
            </div>
            <p class="mt-3 text-sm leading-6 text-[#4b5560]">
              Your session will be released. You can book it again later if you have activities left.
            </p>
          </template>

          <!-- remove -->
          <template v-else-if="removing">
            <h3 id="plan-modal-title" class="pr-8 text-lg font-extrabold text-[#1a1a28]">Remove {{ removing.name }}?</h3>
            <p class="mt-2 text-sm leading-6 text-[#4b5560]">This frees up a brand slot in your plan.</p>
          </template>
        </div>

        <div class="space-y-5 px-6 pb-7 pt-5 sm:px-8">
          <!-- Unselect: what changes -->
          <div v-if="unselecting" class="space-y-2 bg-[#fff1f4] p-4 text-xs text-[#8a2846]" style="border-radius: 14px 14px 30px 14px">
            <p class="flex gap-2">
              <PhInfo :size="15" weight="bold" class="mt-px shrink-0" />
              Frees 1 activity: you'll have {{ sub.totalRemaining + 1 }} of {{ sub.maxActivities }} left this month.
            </p>
            <p v-if="unselectInvites" class="flex gap-2">
              <PhInfo :size="15" weight="bold" class="mt-px shrink-0" />
              {{ unselectInvites }} team {{ unselectInvites === 1 ? 'invite was' : 'invites were' }} sent for it.
            </p>
          </div>

          <!-- Service: pick a session -->
          <div v-if="service">
            <p class="text-[11px] font-semibold uppercase tracking-[.14em] text-[#147c9e]">When</p>
            <template v-if="sessions.length">
              <div
                v-if="!showCalendar && chosenSession"
                class="mt-2 flex items-center justify-between gap-3 rounded-brand-sm border border-[#1aa8d6]/20 bg-[#f2fbfe] px-3 py-2.5"
              >
                <span class="min-w-0">
                  <span class="block text-xs font-semibold text-[#1a1a28]">{{ chosenSession.date }}</span>
                  <span class="text-[11px] text-[#717182]">{{ chosenSession.time }} · {{ chosenSession.seatsLeft }} seats left</span>
                </span>
                <button type="button" class="shrink-0 text-xs font-semibold text-[#147c9e] hover:underline" @click="showCalendar = true">
                  Change
                </button>
              </div>
              <SessionCalendar v-else v-model="sessionId" :sessions="sessions" />
            </template>
            <p v-else class="mt-1.5 rounded-brand-sm bg-[#f2fbfe] px-3 py-2.5 text-[11px] text-[#5b6472]">
              {{ service.vendorName }} will arrange a date with you after you add it.
            </p>
          </div>

          <!-- Service: team size (corporate plans) -->
          <div v-if="service && isCorporate" class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <p class="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[.14em] text-[#147c9e]">
                <PhUsers :size="13" weight="bold" /> How many people
              </p>
              <p class="text-[11px] text-[#717182]">Up to {{ maxTeam }} on your plan</p>
            </div>
            <div class="flex shrink-0 items-center gap-1 rounded-brand-sm bg-[#f2fbfe] p-1">
              <button
                type="button"
                aria-label="Fewer people"
                :disabled="teamSize <= 1"
                class="grid h-8 w-8 place-items-center rounded-brand-sm bg-white text-[#147c9e] shadow-sm transition hover:bg-[#e8f9ff] disabled:opacity-40"
                @click="teamSize--"
              >
                <PhMinus :size="13" weight="bold" />
              </button>
              <span class="w-8 text-center text-sm font-extrabold text-[#1a1a28]" aria-live="polite">{{ teamSize }}</span>
              <button
                type="button"
                aria-label="More people"
                :disabled="teamSize >= maxTeam"
                class="grid h-8 w-8 place-items-center rounded-brand-sm bg-white text-[#147c9e] shadow-sm transition hover:bg-[#e8f9ff] disabled:opacity-40"
                @click="teamSize++"
              >
                <PhPlus :size="13" weight="bold" />
              </button>
            </div>
          </div>

          <!-- What changes in the plan -->
          <ul v-if="adding || service" class="space-y-2 rounded-brand bg-[#f2fbfe] p-4 text-xs text-[#3f5a66]">
            <template v-if="adding">
              <li class="flex gap-2">
                <PhCheck :size="14" weight="bold" class="mt-0.5 shrink-0 text-[#1aa8d6]" />
                Brand {{ sub.brandCount + 1 }} of {{ sub.maxBrands }} in your plan
              </li>
              <li class="flex gap-2">
                <PhCheck :size="14" weight="bold" class="mt-0.5 shrink-0 text-[#1aa8d6]" />
                Its services share your {{ sub.maxActivities }} activities a month
              </li>
            </template>
            <li v-else class="flex gap-2">
              <PhCheck :size="14" weight="bold" class="mt-0.5 shrink-0 text-[#1aa8d6]" />
              Uses {{ sub.selectedActivities.length + 1 }} of {{ sub.maxActivities }} activities this month
            </li>
          </ul>

          <!-- What gets cleared -->
          <div v-if="clearedActivities.length" class="bg-[#fffaeb] p-4" style="border-radius: 14px 14px 30px 14px">
            <p class="flex items-center gap-2 text-xs font-semibold text-[#92590a]">
              <PhInfo :size="15" weight="bold" />
              {{ activityLabel(clearedActivities.length) }} will be cleared
            </p>
            <div class="mt-2.5 flex flex-wrap gap-1.5">
              <span
                v-for="act in clearedActivities"
                :key="act.id"
                class="rounded-brand-sm bg-white px-2.5 py-1 text-[11px] font-medium text-[#5b6472] shadow-[0_1px_2px_rgba(0,0,0,.04)]"
              >
                {{ act.name }}
              </span>
            </div>
          </div>

          <div class="flex flex-col gap-2.5 sm:flex-row-reverse">
            <button
              type="button"
              :disabled="needsSession"
              :class="[
                'inline-flex h-11 w-full items-center justify-center gap-2 rounded-brand px-5 text-sm font-semibold text-white transition disabled:opacity-40 sm:flex-1',
                isDestructive ? 'bg-[#e11d48] hover:bg-[#be123c]' : 'bg-[#1aa8d6] hover:bg-[#1592bb]',
              ]"
              @click="confirm"
            >
              {{ confirmLabel }}
              <PhArrowRight v-if="!isDestructive" :size="16" weight="bold" />
            </button>
            <button
              type="button"
              class="inline-flex h-11 w-full items-center justify-center rounded-brand border border-[#d9e6ea] bg-white px-5 text-sm font-medium text-[#414153] transition hover:border-[#1a1a28]/25 hover:text-[#1a1a28] sm:w-auto"
              @click="sub.cancelBrandModal()"
            >
              Cancel
            </button>
          </div>
        </div>
      </Motion>
    </div>
  </AnimatePresence>
</template>
