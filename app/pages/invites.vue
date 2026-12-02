<script setup lang="ts">
import { computed, ref } from 'vue';
import { PhUsers, PhUserMinus, PhMagnifyingGlass, PhCopy, PhCheck, PhEnvelopeSimple } from '@phosphor-icons/vue';
import type { EmployeeInvite } from '~/types/subscription';

type StatusFilter = 'all' | 'Going' | 'Pending' | 'Cancelled';

const route = useRoute();
const urlActivityId = computed(() => (route.query.activityId as string | undefined) ?? null);

const sub = useSubscription();

const searchQuery = ref('');
const statusFilter = ref<StatusFilter>('all');
const copiedCode = ref<string | null>(null);

// Modal State
const isSlotModalOpen = ref(false);
const selectedActivityForModal = ref({
  id: sub.selectedActivities[0]?.id || 'ceramic-pottery-workshop',
  name: sub.selectedActivities[0]?.name || 'Ceramic Pottery Workshop',
});

// Metrics
const totalInvites = computed(() => sub.employeeInvites.length);
const goingCount = computed(() => sub.employeeInvites.filter((i) => i.status === 'Going').length);
const pendingCount = computed(() => sub.employeeInvites.filter((i) => i.status === 'Pending').length);
const cancelledCount = computed(
  () => sub.employeeInvites.filter((i) => i.status === 'Cancelled' || i.status === 'Not Going').length,
);

// Total available corporate slots across active activities
// Total seats across bookings: each booking's chosen team size, else the plan's seats per activity
const totalSlotsCapacity = computed(() =>
  sub.selectedActivities.reduce((n, a) => n + (a.teamSize ?? sub.employeeSlotsPerActivity), 0),
);
const activeAssignedSlots = computed(() => sub.employeeInvites.filter((i) => i.status !== 'Cancelled').length);

const filteredInvites = computed(() => {
  const query = searchQuery.value.toLowerCase();
  return sub.employeeInvites.filter((inv) => {
    const matchesActivity = !urlActivityId.value || inv.activityId === urlActivityId.value;
    const matchesStatus =
      statusFilter.value === 'all' ||
      (statusFilter.value === 'Cancelled' ? inv.status === 'Cancelled' || inv.status === 'Not Going' : inv.status === statusFilter.value);
    const matchesSearch =
      query === '' ||
      inv.employeeName.toLowerCase().includes(query) ||
      inv.employeeEmail.toLowerCase().includes(query) ||
      inv.inviteCode.toLowerCase().includes(query) ||
      inv.activityName.toLowerCase().includes(query);
    return matchesActivity && matchesStatus && matchesSearch;
  });
});

const statusTabs = computed<{ id: StatusFilter; label: string; count: number }[]>(() => [
  { id: 'all', label: 'All invites', count: totalInvites.value },
  { id: 'Going', label: 'Going', count: goingCount.value },
  { id: 'Pending', label: 'Pending', count: pendingCount.value },
  { id: 'Cancelled', label: 'Declined or cancelled', count: cancelledCount.value },
]);

const filterClass = (id: StatusFilter) => [
  'flex w-full items-center justify-between rounded-brand-sm px-3 py-2 text-left text-xs font-bold transition',
  statusFilter.value === id ? 'bg-[#1aa8d6] text-white' : 'text-[#717182] hover:bg-[#e8f9ff]',
];
const filterCountClass = (id: StatusFilter) => [
  'rounded-brand-sm px-1.5 py-0.5 text-[10px] font-extrabold',
  statusFilter.value === id ? 'bg-white/25 text-white' : 'bg-[#f2fbfe] text-[#717182]',
];

const handleCopyCode = (code: string) => {
  navigator.clipboard.writeText(code);
  copiedCode.value = code;
  setTimeout(() => (copiedCode.value = null), 2000);
};

const handleOpenInviteModal = (actId: string, actName: string) => {
  selectedActivityForModal.value = { id: actId, name: actName };
  isSlotModalOpen.value = true;
};

/** Text and dot colour for an invite status. */
const statusTone = (status: EmployeeInvite['status']) =>
  status === 'Going'
    ? { text: 'text-[#059669]', dot: 'bg-[#10b981]' }
    : status === 'Pending'
      ? { text: 'text-[#92590a]', dot: 'bg-[#f59e0b]' }
      : { text: 'text-[#be123c]', dot: 'bg-[#e11d48]' };

const policies = [
  'Each invite holds one seat for that booking.',
  'If someone declines or is removed, their seat opens up again.',
  'People get a one-time code by email to join.',
];
</script>

<template>
  <div class="min-h-screen bg-[#f7fcff] text-[#1a1a28]" style="font-family: 'Century Gothic', CenturyGothic, AppleGothic, sans-serif">
    <UniversalSidebar />

    <EmployeeSlotManagerModal
      :is-open="isSlotModalOpen"
      :activity-id="selectedActivityForModal.id"
      :activity-name="selectedActivityForModal.name"
      @close="isSlotModalOpen = false"
    />

    <div
      class="mx-auto grid max-w-[1320px] gap-6 px-5 pt-6 pb-28 sm:px-8 sm:pt-8 lg:gap-8 lg:py-10 lg:pb-14 lg:pl-[104px] lg:pr-10 lg:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[200px_minmax(0,1fr)_260px] 2xl:max-w-[1600px] 2xl:gap-7 2xl:py-12 2xl:grid-cols-[280px_minmax(0,1fr)_280px]"
    >
      <!-- Left: status filter (same pattern as Bookings and Discover) -->
      <aside class="hidden lg:block">
        <div class="sticky top-8 bg-white p-5 shadow-[0_12px_36px_rgba(28,118,155,.07)]" style="border-radius: 20px 20px 64px 20px">
          <p class="text-sm font-extrabold text-[#1a1a28]">Invite status</p>
          <div class="mt-3 space-y-2">
            <button v-for="tab in statusTabs" :key="tab.id" type="button" :class="filterClass(tab.id)" @click="statusFilter = tab.id">
              <span>{{ tab.label }}</span>
              <span :class="filterCountClass(tab.id)">{{ tab.count }}</span>
            </button>
          </div>
        </div>
      </aside>

      <main class="min-w-0">
        <header class="overflow-hidden bg-white p-6 shadow-[0_16px_42px_rgba(28,118,155,.08)]" style="border-radius: 20px 20px 64px 20px">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 class="text-3xl font-extrabold leading-tight">Team invites</h1>
              <p class="mt-1.5 text-sm text-[#717182]">
                {{ activeAssignedSlots }} of {{ totalSlotsCapacity || sub.employeeSlotsPerActivity }} seats filled across your bookings.
              </p>
            </div>
            <button
              v-if="sub.selectedActivities.length > 0"
              type="button"
              class="inline-flex h-10 items-center gap-2 rounded-brand bg-[#1aa8d6] px-5 text-sm font-semibold text-white transition hover:bg-[#1592bb]"
              @click="handleOpenInviteModal(sub.selectedActivities[0]!.id, sub.selectedActivities[0]!.name)"
            >
              <PhUsers :size="16" weight="bold" /> Invite team
            </button>
          </div>

          <!-- Mobile filter -->
          <div class="mt-4 flex gap-2 overflow-x-auto lg:hidden">
            <button
              v-for="tab in statusTabs"
              :key="tab.id"
              type="button"
              :class="['shrink-0 whitespace-nowrap', ...filterClass(tab.id)]"
              @click="statusFilter = tab.id"
            >
              {{ tab.label }} · {{ tab.count }}
            </button>
          </div>

          <div
            class="mt-5 flex items-center gap-3 border border-[#33c4f0]/20 bg-[#f8fdff] px-4 py-3 text-sm text-[#717182]"
            style="border-radius: 16px 16px 40px 16px"
          >
            <PhMagnifyingGlass :size="17" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search by name, email, code or activity"
              class="w-full bg-transparent text-sm text-[#1a1a28] outline-none placeholder:text-[#717182]"
            />
          </div>
        </header>

        <!-- Invite list -->
        <div class="mt-6 bg-white p-2 shadow-[0_12px_36px_rgba(28,118,155,.07)] sm:p-3" style="border-radius: 20px 20px 48px 20px">
          <p v-if="filteredInvites.length === 0" class="px-4 py-10 text-center text-sm text-[#717182]">No invites match your search.</p>
          <ul v-else class="divide-y divide-[#33c4f0]/10">
            <li v-for="inv in filteredInvites" :key="inv.id" class="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-3.5">
              <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e8f9ff] text-xs font-extrabold text-[#147c9e]">
                {{ inv.employeeName.substring(0, 2).toUpperCase() }}
              </span>
              <div class="min-w-0 flex-1 basis-40">
                <p class="truncate text-sm font-semibold text-[#1a1a28]">{{ inv.employeeName }}</p>
                <p class="truncate text-[11px] text-[#717182]">{{ inv.employeeEmail }}<template v-if="inv.department"> · {{ inv.department }}</template></p>
              </div>
              <div class="min-w-0 basis-44">
                <p class="truncate text-xs text-[#414153]">{{ inv.activityName }}</p>
                <button
                  type="button"
                  class="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] text-[#717182] transition hover:text-[#147c9e]"
                  :title="copiedCode === inv.inviteCode ? 'Copied' : 'Copy invite code'"
                  @click="handleCopyCode(inv.inviteCode)"
                >
                  {{ inv.inviteCode }}
                  <PhCheck v-if="copiedCode === inv.inviteCode" :size="12" class="text-[#10b981]" />
                  <PhCopy v-else :size="12" />
                </button>
              </div>

              <label :class="['relative inline-flex shrink-0 items-center gap-1.5 text-xs font-medium', statusTone(inv.status).text]">
                <span :class="['h-2 w-2 rounded-full', statusTone(inv.status).dot]" />
                <select
                  :value="inv.status"
                  :aria-label="`Status for ${inv.employeeName}`"
                  class="cursor-pointer appearance-none bg-transparent pr-1 outline-none"
                  @change="sub.updateInviteStatus(inv.id, ($event.target as HTMLSelectElement).value as EmployeeInvite['status'])"
                >
                  <option value="Going">Going</option>
                  <option value="Pending">Pending</option>
                  <option value="Not Going">Declined</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </label>

              <div class="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  class="grid h-8 w-8 place-items-center rounded-brand-sm text-[#a0a4b0] transition hover:bg-[#e8f9ff] hover:text-[#147c9e]"
                  title="Copy invite link"
                  :aria-label="`Copy invite link for ${inv.employeeName}`"
                  @click="handleCopyCode(`https://creativeself.app/invite?code=${inv.inviteCode}`)"
                >
                  <PhEnvelopeSimple :size="16" />
                </button>
                <button
                  type="button"
                  class="grid h-8 w-8 place-items-center rounded-brand-sm text-[#a0a4b0] transition hover:bg-[#fff1f4] hover:text-[#e11d48]"
                  title="Remove from this booking"
                  :aria-label="`Remove ${inv.employeeName}`"
                  @click="sub.cancelEmployeeInvite(inv.id)"
                >
                  <PhUserMinus :size="16" />
                </button>
              </div>
            </li>
          </ul>
        </div>
      </main>

      <!-- Right: plan + how it works -->
      <aside class="min-w-0 lg:col-start-2 xl:col-start-auto">
        <div class="sticky top-8 space-y-6">
          <PlanSummaryCard compact />
          <div class="bg-white p-5 shadow-[0_12px_36px_rgba(28,118,155,.07)]" style="border-radius: 20px 20px 64px 20px">
            <p class="text-[11px] font-semibold uppercase tracking-[.14em] text-[#147c9e]">How invites work</p>
            <ul class="mt-3 space-y-2.5">
              <li v-for="rule in policies" :key="rule" class="flex gap-2 text-xs leading-5 text-[#5b6472]">
                <PhCheck :size="14" weight="bold" class="mt-0.5 shrink-0 text-[#1aa8d6]" />
                {{ rule }}
              </li>
            </ul>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>
