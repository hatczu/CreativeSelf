import { computed, reactive, ref, watch } from 'vue';
import type { ActivityItem, EmployeeInvite, VendorBrand } from '~/types/subscription';
import { PLAN_PRESETS } from '~/data/planPresets';
import { mockVendors } from '~/data/subscriptionData';
import {
  DEFAULT_ACTIVITIES,
  DEFAULT_BRAND,
  DEFAULT_INVITES,
  DEFAULT_VENDOR_CONFIRMED,
} from '~/data/subscriptionDefaults';

const STORAGE_KEY_PLAN = 'creative_self_selected_plan';
/** Legacy single-brand key, read once to migrate. */
const STORAGE_KEY_BRAND = 'creative_self_selected_brand';
const STORAGE_KEY_BRANDS = 'creative_self_selected_brands';
const STORAGE_KEY_ACTIVITIES = 'creative_self_selected_activities';
const STORAGE_KEY_INVITES = 'creative_self_employee_invites';
const STORAGE_KEY_VENDOR_CONFIRMED = 'creative_self_vendor_confirmed_activities';

/**
 * Plan rules: a plan allows `maxBrands` brands and `maxActivities` activities per month.
 * Activities are shared across the picked brands, and can only come from picked brands.
 */
export type SelectActivityResult = {
  success: boolean;
  /** brand_not_selected: the service's brand isn't in the plan. limit_reached: no activities left this month. */
  reason?: 'brand_not_selected' | 'limit_reached';
};

/**
 * Confirmation pop-up state (rendered by BrandChangeConfirmationModal):
 * - add: confirm adding a brand to the plan.
 * - service: confirm picking a service from a brand already in the plan.
 * - remove: removing a brand that still has activities.
 * - unselect: removing a picked service (always warns first).
 */
export type BrandModalState =
  | { mode: 'add'; incoming: VendorBrand }
  | { mode: 'service'; activity: ActivityItem; preselectSessionId?: string }
  | { mode: 'remove'; brandId: string }
  | { mode: 'unselect'; activity: ActivityItem }
  | null;

/** Build the stored brand record from the brand catalogue. */
function brandFromVendorId(vendorId: string, fallbackName = 'Service brand'): VendorBrand {
  const v = mockVendors.find((item) => item.id === vendorId);
  if (!v) return { id: vendorId, name: fallbackName, rating: 4.8 };
  return {
    id: v.id,
    name: v.name,
    rating: v.rating,
    specialty: v.specialty,
    color: v.color,
    avatar: v.avatar,
  };
}

function readJson<T>(key: string): T | undefined {
  const saved = safeStorage.get(key);
  if (!saved) return undefined;
  try {
    return JSON.parse(saved) as T;
  } catch {
    return undefined;
  }
}

/** Merge persisted items with any defaults that are missing from storage. */
function withMissingDefaults<T extends { id: string }>(saved: unknown, defaults: T[]): T[] {
  if (Array.isArray(saved) && saved.length > 0) {
    const existingIds = new Set((saved as T[]).map((item) => item.id));
    return [...(saved as T[]), ...defaults.filter((item) => !existingIds.has(item.id))];
  }
  return [...defaults];
}

function createSubscriptionStore() {
  const currentPlanKey = ref<string>(
    safeStorage.get(STORAGE_KEY_PLAN) || 'advanced-creative-team',
  );
  const activePlan = computed(() => PLAN_PRESETS[currentPlanKey.value] ?? PLAN_PRESETS['advanced-creative-team']!);

  const selectedActivities = ref<ActivityItem[]>(
    withMissingDefaults(readJson(STORAGE_KEY_ACTIVITIES), DEFAULT_ACTIVITIES),
  );

  const initialBrands = (): VendorBrand[] => {
    const saved = readJson<VendorBrand[]>(STORAGE_KEY_BRANDS);
    const legacy = readJson<VendorBrand>(STORAGE_KEY_BRAND);
    const brands: VendorBrand[] = Array.isArray(saved) ? [...saved] : legacy ? [legacy] : [{ ...DEFAULT_BRAND }];
    // Every brand that has a selected activity must be in the list.
    for (const act of selectedActivities.value) {
      if (!brands.some((b) => b.id === act.vendorId)) brands.push(brandFromVendorId(act.vendorId, act.vendorName));
    }
    return brands;
  };
  const selectedBrands = ref<VendorBrand[]>(initialBrands());
  safeStorage.remove(STORAGE_KEY_BRAND);
  const employeeInvites = ref<EmployeeInvite[]>(withMissingDefaults(readJson(STORAGE_KEY_INVITES), DEFAULT_INVITES));

  const savedConfirmed = readJson<unknown>(STORAGE_KEY_VENDOR_CONFIRMED);
  const vendorConfirmedActivities = ref<string[]>(
    Array.isArray(savedConfirmed)
      ? Array.from(new Set([...(savedConfirmed as string[]), ...DEFAULT_VENDOR_CONFIRMED]))
      : [...DEFAULT_VENDOR_CONFIRMED],
  );

  const isLimitModalOpen = ref(false);
  /** Which plan limit the limit pop-up explains: activities per month, or number of brands. */
  const limitReason = ref<{ kind: 'activities' } | { kind: 'brands' }>({ kind: 'activities' });
  const brandModal = ref<BrandModalState>(null);

  const brandCount = computed(() => selectedBrands.value.length);
  const canAddBrand = computed(() => brandCount.value < activePlan.value.maxBrands);
  const totalRemaining = computed(() => Math.max(activePlan.value.maxActivities - selectedActivities.value.length, 0));

  const isBrandSelected = (vendorId: string) => selectedBrands.value.some((b) => b.id === vendorId);
  const activitiesForBrand = (vendorId: string) => selectedActivities.value.filter((a) => a.vendorId === vendorId);

  {
    watch(currentPlanKey, (value) => safeStorage.set(STORAGE_KEY_PLAN, value), { immediate: true });
    watch(selectedBrands, (value) => safeStorage.set(STORAGE_KEY_BRANDS, JSON.stringify(value)), {
      deep: true,
      immediate: true,
    });
    watch(selectedActivities, (value) => safeStorage.set(STORAGE_KEY_ACTIVITIES, JSON.stringify(value)), {
      deep: true,
      immediate: true,
    });
    watch(employeeInvites, (value) => safeStorage.set(STORAGE_KEY_INVITES, JSON.stringify(value)), {
      deep: true,
      immediate: true,
    });
    watch(
      vendorConfirmedActivities,
      (value) => safeStorage.set(STORAGE_KEY_VENDOR_CONFIRMED, JSON.stringify(value)),
      { deep: true, immediate: true },
    );
  }

  const isVendorConfirmed = (activityId: string) => vendorConfirmedActivities.value.includes(activityId);

  const confirmActivityByVendor = (activityId: string) => {
    if (!vendorConfirmedActivities.value.includes(activityId)) {
      vendorConfirmedActivities.value = [...vendorConfirmedActivities.value, activityId];
    }
  };

  const setPlan = (planKeyOrName: string) => {
    if (PLAN_PRESETS[planKeyOrName]) {
      currentPlanKey.value = planKeyOrName;
      return;
    }
    const foundKey = Object.keys(PLAN_PRESETS).find(
      (k) => PLAN_PRESETS[k]!.name.toLowerCase() === planKeyOrName.toLowerCase(),
    );
    if (foundKey) currentPlanKey.value = foundKey;
  };

  const addBrand = (brand: VendorBrand) => {
    if (isBrandSelected(brand.id) || !canAddBrand.value) return false;
    selectedBrands.value = [...selectedBrands.value, brand];
    return true;
  };

  const dropBrand = (brandId: string) => {
    selectedBrands.value = selectedBrands.value.filter((b) => b.id !== brandId);
    selectedActivities.value = selectedActivities.value.filter((a) => a.vendorId !== brandId);
  };

  /** Add a brand directly (no pop-up). Returns false when every brand slot is taken. */
  const selectBrand = (brand: VendorBrand) => isBrandSelected(brand.id) || addBrand(brand);

  /** Why this brand can't be added right now, or null when it can. */
  const addBrandBlockReason = (vendorId: string): string | null => {
    if (isBrandSelected(vendorId) || canAddBrand.value) return null;
    const n = activePlan.value.maxBrands;
    return `You've picked all ${n} brand${n === 1 ? '' : 's'} in your plan. Remove one to add another.`;
  };

  /** Ask to add a brand: always confirms in a pop-up. Shows the limit pop-up when every slot is taken. */
  const requestAddBrand = (brand: VendorBrand) => {
    if (isBrandSelected(brand.id)) return;
    if (!canAddBrand.value) {
      openLimitModal('brands');
      return;
    }
    brandModal.value = { mode: 'add', incoming: brand };
  };

  /** Remove a brand. Confirms first when it still has activities, since those are cleared too. */
  const removeBrand = (brandId: string) => {
    if (activitiesForBrand(brandId).length > 0) {
      brandModal.value = { mode: 'remove', brandId };
      return;
    }
    dropBrand(brandId);
  };

  /** Why a service from this brand can't be picked right now, or null when it can. */
  const selectBlockReason = (vendorId: string): string | null => {
    if (!isBrandSelected(vendorId)) {
      const name = mockVendors.find((v) => v.id === vendorId)?.name ?? 'this brand';
      return `Add ${name} to your plan first to pick its services.`;
    }
    if (totalRemaining.value === 0) {
      return `You've used all ${activePlan.value.maxActivities} activities in your plan this month.`;
    }
    return null;
  };

  /**
   * Ask to pick a service: always confirms in a pop-up, where the user picks a session
   * (and team size on corporate plans). Does nothing while it is blocked.
   */
  const requestSelectActivity = (activity: ActivityItem, opts: { sessionId?: string } = {}) => {
    if (selectedActivities.value.some((item) => item.id === activity.id)) return;
    if (selectBlockReason(activity.vendorId)) return;
    brandModal.value = { mode: 'service', activity, preselectSessionId: opts.sessionId };
  };

  /** Ask to remove a picked service: always warns in a pop-up first. */
  const requestUnselectActivity = (activityId: string) => {
    const activity = selectedActivities.value.find((item) => item.id === activityId);
    if (activity) brandModal.value = { mode: 'unselect', activity };
  };

  /** Confirm the open pop-up. For a service, `details` carries the chosen session and team size. */
  const confirmBrandModal = (details: Pick<ActivityItem, 'session' | 'teamSize'> = {}) => {
    const modal = brandModal.value;
    if (!modal) return;
    brandModal.value = null;
    if (modal.mode === 'remove') dropBrand(modal.brandId);
    else if (modal.mode === 'add') addBrand(modal.incoming);
    else if (modal.mode === 'service') selectActivity({ ...modal.activity, ...details });
    else if (modal.mode === 'unselect') unselectActivity(modal.activity.id);
  };

  const cancelBrandModal = () => {
    brandModal.value = null;
  };

  /** Add a service directly (no pop-up). Only services from brands in the plan, within the monthly total. */
  const selectActivity = (activity: ActivityItem): SelectActivityResult => {
    if (selectedActivities.value.some((item) => item.id === activity.id)) return { success: true };
    if (!isBrandSelected(activity.vendorId)) return { success: false, reason: 'brand_not_selected' };
    if (selectedActivities.value.length >= activePlan.value.maxActivities) {
      openLimitModal('activities');
      return { success: false, reason: 'limit_reached' };
    }
    selectedActivities.value = [...selectedActivities.value, activity];
    return { success: true };
  };

  const unselectActivity = (activityId: string) => {
    selectedActivities.value = selectedActivities.value.filter((item) => item.id !== activityId);
  };

  const isActivitySelected = (activityId: string) => selectedActivities.value.some((item) => item.id === activityId);

  /** True when a service from this brand can be picked now. */
  const canSelectActivity = (vendorId: string) => selectBlockReason(vendorId) === null;

  const openLimitModal = (kind: 'activities' | 'brands' = 'activities') => {
    limitReason.value = { kind };
    isLimitModalOpen.value = true;
  };
  const closeLimitModal = () => {
    isLimitModalOpen.value = false;
  };

  const sendEmployeeInvite = (newInvite: Omit<EmployeeInvite, 'id' | 'sentAt' | 'inviteCode'>): EmployeeInvite => {
    const randomCode = `CS-INV-${Math.floor(1000 + Math.random() * 9000)}-${newInvite.employeeName
      .substring(0, 2)
      .toUpperCase()}`;
    const invite: EmployeeInvite = {
      ...newInvite,
      id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      inviteCode: randomCode,
      sentAt: new Date().toISOString().split('T')[0]!,
    };
    employeeInvites.value = [invite, ...employeeInvites.value];
    return invite;
  };

  const updateInviteStatus = (inviteId: string, status: EmployeeInvite['status']) => {
    employeeInvites.value = employeeInvites.value.map((item) => (item.id === inviteId ? { ...item, status } : item));
  };

  const cancelEmployeeInvite = (inviteId: string) => updateInviteStatus(inviteId, 'Cancelled');

  const getInvitesForActivity = (activityId: string) =>
    employeeInvites.value.filter((inv) => inv.activityId === activityId && inv.status !== 'Cancelled');

  return reactive({
    planName: computed(() => activePlan.value.name),
    planType: computed(() => activePlan.value.type),
    maxBrands: computed(() => activePlan.value.maxBrands),
    maxActivities: computed(() => activePlan.value.maxActivities),
    employeeSlotsPerActivity: computed(() => activePlan.value.employeeSlotsPerActivity),
    selectedBrands,
    brandCount,
    canAddBrand,
    totalRemaining,
    selectedActivities,
    isLimitModalOpen,
    limitReason,
    brandModal,
    employeeInvites,
    vendorConfirmedActivities,
    setPlan,
    isBrandSelected,
    activitiesForBrand,
    selectBrand,
    requestAddBrand,
    addBrandBlockReason,
    removeBrand,
    confirmBrandModal,
    cancelBrandModal,
    selectActivity,
    requestSelectActivity,
    selectBlockReason,
    unselectActivity,
    requestUnselectActivity,
    isActivitySelected,
    canSelectActivity,
    openLimitModal,
    closeLimitModal,
    sendEmployeeInvite,
    updateInviteStatus,
    cancelEmployeeInvite,
    getInvitesForActivity,
    isVendorConfirmed,
    confirmActivityByVendor,
  });
}

let store: ReturnType<typeof createSubscriptionStore> | undefined;

/**
 * Global subscription / plan state (replaces the former React SubscriptionContext).
 * Returns a reactive object — access properties as `sub.selectedBrands` rather than
 * destructuring, so reactivity is preserved.
 */
export function useSubscription() {
  if (!store) store = createSubscriptionStore();
  return store;
}
