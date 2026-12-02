<script setup lang="ts">
import { computed, ref } from 'vue';
import { PhX, PhCopy, PhCheck, PhUserMinus, PhInfo, PhPaperPlaneRight } from '@phosphor-icons/vue';
import type { EmployeeInvite } from '~/types/subscription';

const props = defineProps<{ isOpen: boolean; activityId: string; activityName: string }>();
const emit = defineEmits<{ close: [] }>();

const sub = useSubscription();

const employeeName = ref('');
const employeeEmail = ref('');
const department = ref('Design & Engineering');
const lastSentInvite = ref<EmployeeInvite | null>(null);
const copiedCode = ref<string | null>(null);

const currentInvites = computed(() => sub.getInvitesForActivity(props.activityId));
const activeCount = computed(() => currentInvites.value.length);
/** Seats for this activity: the team size chosen when it was added, else the plan's seats per activity. */
const capacity = computed(
  () => sub.selectedActivities.find((a) => a.id === props.activityId)?.teamSize ?? sub.employeeSlotsPerActivity,
);
const remainingSlots = computed(() => capacity.value - activeCount.value);
const isConfirmed = computed(() => sub.isVendorConfirmed(props.activityId));

const handleSendInvite = () => {
  if (!isConfirmed.value || !employeeName.value || !employeeEmail.value || remainingSlots.value <= 0) return;

  lastSentInvite.value = sub.sendEmployeeInvite({
    activityId: props.activityId,
    activityName: props.activityName,
    employeeName: employeeName.value,
    employeeEmail: employeeEmail.value,
    department: department.value,
    status: 'Pending',
  });
  employeeName.value = '';
  employeeEmail.value = '';
};

const handleCopyCode = (code: string) => {
  navigator.clipboard.writeText(code);
  copiedCode.value = code;
  setTimeout(() => (copiedCode.value = null), 2000);
};

const percent = computed(() => Math.min(100, Math.round((activeCount.value / Math.max(capacity.value, 1)) * 100)));

/** Text and dot colour for an invite status (same as the Invites page). */
const statusTone = (status: EmployeeInvite['status']) =>
  status === 'Going'
    ? { text: 'text-[#059669]', dot: 'bg-[#10b981]' }
    : status === 'Pending'
      ? { text: 'text-[#92590a]', dot: 'bg-[#f59e0b]' }
      : { text: 'text-[#be123c]', dot: 'bg-[#e11d48]' };

const inputClass =
  'w-full rounded-brand-sm border border-[#d9e6ea] bg-white px-3 py-2.5 text-sm text-[#1a1a28] outline-none transition placeholder:text-[#a0a4b0] focus:border-[#1aa8d6]';
</script>

<template>
  <AnimatePresence>
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6"
      :style="{ background: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-modal-title"
      @click.self="emit('close')"
    >
      <Motion
        :initial="{ opacity: 0, scale: 0.95, y: 20 }"
        :animate="{ opacity: 1, scale: 1, y: 0 }"
        :exit="{ opacity: 0, scale: 0.95, y: 20 }"
        class="relative my-8 w-full max-w-2xl overflow-hidden bg-white shadow-[0_30px_80px_rgba(0,60,100,.25)]"
        :style="{ borderRadius: '28px 28px 72px 28px' }"
      >
        <button
          type="button"
          aria-label="Close"
          class="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-brand-sm bg-white/70 text-[#5b6472] backdrop-blur transition hover:bg-white hover:text-[#1a1a28]"
          @click="emit('close')"
        >
          <PhX :size="18" />
        </button>

        <!-- Header -->
        <div class="px-6 pb-5 pt-8 sm:px-8" style="background: linear-gradient(160deg, #dff0fa 0%, #e9f6f1 55%, #fff9d9 100%)">
          <p class="text-[11px] font-semibold uppercase tracking-[.14em] text-[#147c9e]">Invite your team</p>
          <h3 id="invite-modal-title" class="mt-0.5 pr-10 text-lg font-extrabold leading-snug text-[#1a1a28]">{{ activityName }}</h3>

          <div class="mt-4">
            <div class="flex items-baseline justify-between text-xs">
              <span class="text-[#3f5a66]"><span class="font-semibold text-[#1a1a28]">{{ activeCount }}</span> of {{ capacity }} seats filled</span>
              <span class="text-[#5b6472]">{{ remainingSlots > 0 ? `${remainingSlots} left` : 'All seats filled' }}</span>
            </div>
            <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white">
              <div class="h-full rounded-full bg-[#1aa8d6] transition-all" :style="{ width: `${percent}%` }" />
            </div>
          </div>
        </div>

        <div class="max-h-[70vh] space-y-6 overflow-y-auto px-6 pb-8 pt-6 sm:px-8">
          <!-- Locked until the brand confirms -->
          <p v-if="!isConfirmed" class="flex gap-2 bg-[#fffaeb] p-4 text-xs leading-5 text-[#8a6a2f]" style="border-radius: 14px 14px 30px 14px">
            <PhInfo :size="15" weight="bold" class="mt-0.5 shrink-0" />
            Invites open once the brand confirms this booking.
          </p>

          <!-- Invite form -->
          <form v-else-if="remainingSlots > 0" class="space-y-3" @submit.prevent="handleSendInvite">
            <div class="grid gap-3 sm:grid-cols-3">
              <label class="block">
                <span class="mb-1 block text-[11px] text-[#717182]">Name</span>
                <input v-model="employeeName" type="text" required placeholder="Jordan Lee" :class="inputClass" />
              </label>
              <label class="block">
                <span class="mb-1 block text-[11px] text-[#717182]">Work email</span>
                <input v-model="employeeEmail" type="email" required placeholder="jordan@company.com" :class="inputClass" />
              </label>
              <label class="block">
                <span class="mb-1 block text-[11px] text-[#717182]">Department</span>
                <input v-model="department" type="text" placeholder="Engineering" :class="inputClass" />
              </label>
            </div>
            <button
              type="submit"
              class="flex h-11 w-full items-center justify-center gap-2 rounded-brand bg-[#1aa8d6] text-sm font-semibold text-white transition hover:bg-[#1592bb]"
            >
              <PhPaperPlaneRight :size="15" weight="bold" /> Send invite
            </button>
          </form>
          <p v-else class="flex gap-2 bg-[#f2fbfe] p-4 text-xs leading-5 text-[#3f5a66]" style="border-radius: 14px 14px 30px 14px">
            <PhInfo :size="15" weight="bold" class="mt-0.5 shrink-0 text-[#1aa8d6]" />
            All {{ capacity }} seats are filled. Remove someone to free a seat.
          </p>

          <!-- Just sent -->
          <div
            v-if="lastSentInvite"
            class="flex flex-wrap items-center justify-between gap-3 bg-[#ecfdf5] px-4 py-3 text-xs text-[#065f46]"
            style="border-radius: 14px 14px 30px 14px"
          >
            <span class="flex items-center gap-1.5">
              <PhCheck :size="14" weight="bold" />
              Invite sent to {{ lastSentInvite.employeeEmail }}
            </span>
            <button
              type="button"
              class="inline-flex items-center gap-1 font-mono text-[11px] font-semibold transition hover:text-[#047857]"
              @click="handleCopyCode(lastSentInvite.inviteCode)"
            >
              {{ lastSentInvite.inviteCode }}
              <PhCheck v-if="copiedCode === lastSentInvite.inviteCode" :size="12" />
              <PhCopy v-else :size="12" />
            </button>
          </div>

          <!-- People invited -->
          <section>
            <p class="text-[11px] font-semibold uppercase tracking-[.14em] text-[#147c9e]">Invited ({{ currentInvites.length }})</p>
            <p v-if="currentInvites.length === 0" class="mt-3 rounded-brand-sm border border-dashed border-[#1aa8d6]/25 px-3 py-5 text-center text-xs text-[#717182]">
              No one invited yet.
            </p>
            <ul v-else class="mt-2 divide-y divide-[#33c4f0]/10">
              <li v-for="inv in currentInvites" :key="inv.id" class="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e8f9ff] text-xs font-extrabold text-[#147c9e]">
                  {{ inv.employeeName.substring(0, 2).toUpperCase() }}
                </span>
                <div class="min-w-0 flex-1 basis-40">
                  <p class="truncate text-sm font-semibold text-[#1a1a28]">{{ inv.employeeName }}</p>
                  <p class="truncate text-[11px] text-[#717182]">{{ inv.employeeEmail }}<template v-if="inv.department"> · {{ inv.department }}</template></p>
                </div>
                <button
                  type="button"
                  class="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-[#717182] transition hover:text-[#147c9e]"
                  :title="copiedCode === inv.inviteCode ? 'Copied' : 'Copy invite code'"
                  @click="handleCopyCode(inv.inviteCode)"
                >
                  {{ inv.inviteCode }}
                  <PhCheck v-if="copiedCode === inv.inviteCode" :size="12" class="text-[#10b981]" />
                  <PhCopy v-else :size="12" />
                </button>
                <label :class="['inline-flex shrink-0 items-center gap-1.5 text-xs font-medium', statusTone(inv.status).text]">
                  <span :class="['h-2 w-2 rounded-full', statusTone(inv.status).dot]" />
                  <select
                    :value="inv.status"
                    :aria-label="`Status for ${inv.employeeName}`"
                    class="cursor-pointer appearance-none bg-transparent outline-none"
                    @change="sub.updateInviteStatus(inv.id, ($event.target as HTMLSelectElement).value as EmployeeInvite['status'])"
                  >
                    <option value="Going">Going</option>
                    <option value="Pending">Pending</option>
                    <option value="Not Going">Declined</option>
                  </select>
                </label>
                <button
                  type="button"
                  class="grid h-8 w-8 shrink-0 place-items-center rounded-brand-sm text-[#a0a4b0] transition hover:bg-[#fff1f4] hover:text-[#e11d48]"
                  title="Remove from this booking"
                  :aria-label="`Remove ${inv.employeeName}`"
                  @click="sub.cancelEmployeeInvite(inv.id)"
                >
                  <PhUserMinus :size="16" />
                </button>
              </li>
            </ul>
          </section>
        </div>
      </Motion>
    </div>
  </AnimatePresence>
</template>
