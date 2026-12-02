<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { PhArrowRight, PhCaretLeft, PhCheck, PhMapPin, PhBuildings, PhShieldCheck, PhEye } from '@phosphor-icons/vue';
import { mockVendors, mockActivities, type Activity } from '~/data/subscriptionData';
import type { ActivityItem } from '~/types/subscription';

const route = useRoute();
const sub = useSubscription();

const vendor = computed(() => mockVendors.find((v) => v.id === route.params.vendorId) || mockVendors[0]!);
const vendorActivities = computed(() => mockActivities.filter((a) => a.vendorId === vendor.value.id));

/** True when this brand is one of the plan's brands. */
const isCurrentBrandSelected = computed(() => sub.isBrandSelected(vendor.value.id));
/** Why this brand can't be added (all brands picked), or null. */
const addBlockReason = computed(() => sub.addBrandBlockReason(vendor.value.id));

const categories = computed(() => Array.from(new Set(vendorActivities.value.map((a) => a.category))));
const activeCategory = ref('All');
const visibleActivities = computed(() =>
  activeCategory.value === 'All' ? vendorActivities.value : vendorActivities.value.filter((a) => a.category === activeCategory.value),
);
watch(vendor, () => (activeCategory.value = 'All'));


const handleCommitBrand = () => {
  const v = vendor.value;
  // Always confirms in a pop-up.
  sub.requestAddBrand({
    id: v.id,
    name: v.name,
    rating: v.rating,
    specialty: v.specialty,
    color: v.color,
    avatar: v.avatar,
  });
};

const handleActivityToggle = (act: Activity) => {
  if (sub.isActivitySelected(act.id)) {
    sub.requestUnselectActivity(act.id);
    return;
  }

  const activityItem: ActivityItem = {
    id: act.id,
    name: act.name,
    vendorId: act.vendorId,
    vendorName: act.vendorName,
    category: act.category,
    duration: act.duration,
    location: act.location,
    description: act.description,
    color: act.color,
    symbol: act.symbol,
    image: act.image,
  };

  // Always confirms in a pop-up; also adds the brand (or offers a swap when every slot is taken).
  sub.requestSelectActivity(activityItem);
};
</script>

<template>
  <div class="min-h-screen bg-[#f7fcff] text-[#1a1a28]" style="font-family: 'Century Gothic', CenturyGothic, AppleGothic, sans-serif">
    <ActivityLimitModal />

    <UniversalSidebar />

    <!-- Main Layout Container -->
    <div
      class="mx-auto grid max-w-[1320px] gap-6 px-5 pt-6 pb-28 sm:px-8 sm:pt-8 lg:gap-8 lg:py-10 lg:pb-14 lg:pl-[104px] lg:pr-10 lg:grid-cols-[minmax(0,1fr)_260px] 2xl:max-w-[1600px] 2xl:gap-7 2xl:py-12 2xl:grid-cols-[minmax(0,1fr)_280px]"
    >
      <!-- Back to the brand list -->
      <NuxtLink
        to="/discover/services"
        class="col-span-full -mb-2 inline-flex w-fit items-center gap-1.5 rounded-brand-sm py-1.5 pr-3 text-sm font-semibold text-[#147c9e] no-underline transition hover:text-[#1a1a28]"
      >
        <PhCaretLeft :size="16" weight="bold" />
        All service brands
      </NuxtLink>

      <!-- Brand status: spans all columns, above the sidebars and content -->
      <div
        v-if="!isCurrentBrandSelected"
        class="sticky top-3 z-30 col-span-full flex flex-wrap items-center justify-between gap-3 border border-[#1aa8d6]/20 px-4 py-3 shadow-[0_10px_28px_rgba(28,118,155,.12)]"
        style="border-radius: 16px 16px 36px 16px; background: linear-gradient(100deg, #dff3fb 0%, #eaf8fd 60%, #fffbe6 100%)"
      >
        <div class="flex min-w-0 items-center gap-3">
          <span class="grid h-8 w-8 shrink-0 place-items-center rounded-brand-sm bg-[#1aa8d6] text-white">
            <PhEye :size="16" weight="bold" />
          </span>
          <p class="min-w-0 text-sm text-[#3f5a66]">
            <span class="font-semibold text-[#1a1a28]">{{ vendor.name }} isn't in your plan yet.</span>
            <template v-if="!addBlockReason">
              Add it to pick its services ({{ sub.brandCount }} of {{ sub.maxBrands }} brands used).
            </template>
            <template v-else> You've picked all {{ sub.maxBrands }} brands in your plan.</template>
          </p>
        </div>
        <HintTooltip :text="addBlockReason">
          <button
            type="button"
            :disabled="!!addBlockReason"
            class="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-brand-sm bg-[#1aa8d6] px-4 text-xs font-semibold text-white transition hover:bg-[#1592bb] disabled:cursor-not-allowed disabled:bg-[#eef2f5] disabled:text-[#a0a4b0]"
            @click="handleCommitBrand"
          >
            Add to plan
            <PhArrowRight :size="13" weight="bold" />
          </button>
        </HintTooltip>
      </div>

      <!-- Center Content Area -->
      <main class="min-w-0">
        <!-- Vendor Hero Banner with Photo -->
        <header
          class="overflow-hidden bg-white shadow-[0_16px_42px_rgba(28,118,155,.08)]"
          style="border-radius: 20px 20px 64px 20px"
        >
          <div class="relative h-52 w-full overflow-hidden">
            <ImageWithFallback :src="vendor.image" :alt="vendor.name" class="h-full w-full object-cover" />
            <div class="absolute inset-0 bg-gradient-to-t from-[#1a1a28] via-[#1a1a28]/40 to-transparent"></div>

            <div class="absolute left-6 bottom-5 right-6 flex flex-wrap items-end justify-between gap-4 text-white">
              <div class="flex items-center gap-4">
                <div class="grid h-16 w-16 place-items-center bg-white text-3xl shadow-lg" style="border-radius: 18px 18px 32px 18px">{{ vendor.avatar }}</div>
                <div>
                  <span class="inline-block rounded-brand-sm bg-white/20 px-3 py-0.5 text-xs font-extrabold uppercase text-white backdrop-blur">
                    {{ vendor.theme }}
                  </span>
                  <h1 class="mt-1 text-3xl font-extrabold text-white">{{ vendor.name }}</h1>
                </div>
              </div>

              <div
                v-if="isCurrentBrandSelected"
                class="inline-flex items-center gap-2 rounded-brand-sm bg-white/95 px-4 py-2 text-xs font-extrabold text-[#059669] shadow-md"
              >
                <PhCheck :size="16" weight="bold" /> In your plan
              </div>
            </div>
          </div>

          <div class="p-6">
            <p class="text-sm leading-6 text-[#414153]">{{ vendor.description }}</p>
            <div class="mt-4 flex flex-wrap gap-5 border-t border-[#33c4f0]/15 pt-4 text-xs font-bold text-[#717182]">
              <span class="flex items-center gap-1.5"> <PhMapPin :size="15" class="text-[#33c4f0]" /> {{ vendor.location }} </span>
              <span class="flex items-center gap-1.5"> <PhShieldCheck :size="15" class="text-[#10b981]" /> Verified Subscription Partner </span>
              <span class="flex items-center gap-1.5">
                <PhBuildings :size="15" class="text-[#8B5CF6]" /> {{ vendorActivities.length }} Activities Included
              </span>
            </div>
          </div>
        </header>

        <!-- Services -->
        <section class="mt-8">
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 class="text-xl font-extrabold text-[#1a1a28]">Services</h2>
              <p class="mt-0.5 text-xs text-[#717182]">
                {{ vendorActivities.length }} {{ vendorActivities.length === 1 ? 'service' : 'services' }}
                <template v-if="!isCurrentBrandSelected"> · add this brand to your plan to book them</template>
              </p>
            </div>
            <div v-if="categories.length > 1" class="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by category">
              <button
                v-for="cat in ['All', ...categories]"
                :key="cat"
                type="button"
                role="tab"
                :aria-selected="activeCategory === cat"
                :class="[
                  'rounded-brand-sm px-3.5 py-1.5 text-xs font-semibold transition',
                  activeCategory === cat
                    ? 'bg-[#1aa8d6] text-white'
                    : 'bg-white text-[#414153] shadow-[0_2px_8px_rgba(28,118,155,.06)] hover:text-[#147c9e]',
                ]"
                @click="activeCategory = cat"
              >
                {{ cat }}
              </button>
            </div>
          </div>

          <div class="mt-4 grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
            <article
              v-for="act in visibleActivities"
              :key="act.id"
              :class="[
                'group flex h-full flex-col overflow-hidden bg-white shadow-[0_12px_36px_rgba(28,118,155,.07)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_48px_rgba(28,118,155,.12)]',
                sub.isActivitySelected(act.id) && 'ring-2 ring-[#10b981]/40',
              ]"
              style="border-radius: 20px 20px 48px 20px"
            >
              <NuxtLink :to="`/discover/services/${act.id}`" class="relative block h-40 overflow-hidden bg-[#e8f9ff]">
                <ImageWithFallback
                  :src="act.image"
                  :alt="act.name"
                  class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span class="absolute left-3 top-3 rounded-brand-sm bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-[#147c9e] backdrop-blur">
                  {{ act.category }}
                </span>
                <span class="absolute right-3 top-3 rounded-brand-sm bg-[#1a1a28]/60 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
                  {{ act.duration }}
                </span>
                <span
                  v-if="sub.isActivitySelected(act.id)"
                  class="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-brand-sm bg-[#10b981] px-2.5 py-1 text-[10px] font-semibold text-white"
                >
                  <PhCheck :size="11" weight="bold" /> Booked
                </span>
              </NuxtLink>

              <div class="flex flex-1 flex-col p-5">
                <h3 class="line-clamp-2 text-base font-extrabold leading-snug text-[#1a1a28]">
                  <NuxtLink :to="`/discover/services/${act.id}`" class="transition hover:text-[#147c9e]">{{ act.name }}</NuxtLink>
                </h3>
                <p class="mt-1.5 line-clamp-2 text-xs leading-5 text-[#717182]">{{ act.description }}</p>

                <div class="mt-auto flex items-center justify-between gap-2 pt-4">
                  <NuxtLink :to="`/discover/services/${act.id}`" class="text-xs font-semibold text-[#147c9e] hover:underline">
                    Details
                  </NuxtLink>

                  <button
                    v-if="sub.isActivitySelected(act.id)"
                    type="button"
                    class="inline-flex h-9 items-center gap-1.5 rounded-brand-sm bg-[#10b981]/10 px-4 text-xs font-semibold text-[#059669] transition hover:bg-[#10b981]/20"
                    title="Cancel booking"
                    @click="handleActivityToggle(act)"
                  >
                    <PhCheck :size="14" weight="bold" /> Booked
                  </button>
                  <HintTooltip v-else-if="sub.selectBlockReason(vendor.id)" :text="sub.selectBlockReason(vendor.id)">
                    <button
                      type="button"
                      disabled
                      class="inline-flex h-9 cursor-not-allowed items-center rounded-brand-sm bg-[#eef2f5] px-4 text-xs font-semibold text-[#a0a4b0]"
                    >
                      Book
                    </button>
                  </HintTooltip>
                  <button
                    v-else
                    type="button"
                    class="inline-flex h-9 items-center rounded-brand-sm bg-[#1aa8d6] px-4 text-xs font-semibold text-white transition hover:bg-[#1592bb]"
                    @click="handleActivityToggle(act)"
                  >
                    Book
                  </button>
                </div>
              </div>
            </article>
          </div>
        </section>
      </main>

      <!-- Right Sidebar: Plan Overview Card -->
      <aside class="min-w-0">
        <div :class="['sticky space-y-6', isCurrentBrandSelected ? 'top-8' : 'top-24']">
          <PlanSummaryCard :current-brand-id="vendor.id" />
        </div>
      </aside>
    </div>
  </div>
</template>
