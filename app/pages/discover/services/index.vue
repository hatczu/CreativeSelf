<script setup lang="ts">
import { computed, ref } from 'vue';
import { PhCaretRight, PhCheck, PhMagnifyingGlass, PhSparkle, PhStar } from '@phosphor-icons/vue';
import { mockVendors, mockActivities, themeCategories, type Vendor } from '~/data/subscriptionData';

// Services and providers share the same brand-discovery view.
definePageMeta({ alias: ['/discover/providers'] });

const sub = useSubscription();

const selectedTheme = ref<string>('all');
const searchQuery = ref('');
const showAiOnly = ref(false);

// Acumen AI score matching
const aiMatchScore = (vendorId: string) => (vendorId === 'studio-lumen' ? 98 : vendorId === 'cocoa-collective' ? 95 : 92);

const filteredVendors = computed(() => {
  const query = searchQuery.value.toLowerCase();
  return mockVendors.filter((v) => {
    const matchesTheme = selectedTheme.value === 'all' || v.theme === selectedTheme.value;
    const matchesSearch =
      query === '' ||
      v.name.toLowerCase().includes(query) ||
      v.specialty.toLowerCase().includes(query) ||
      v.theme.toLowerCase().includes(query);
    const matchesAiFilter = !showAiOnly.value || aiMatchScore(v.id) >= 95;
    return matchesTheme && matchesSearch && matchesAiFilter;
  });
});

const activeThemeObj = computed(() => themeCategories.find((t) => t.id === selectedTheme.value));
const vendorActivities = (vendorId: string) => mockActivities.filter((a) => a.vendorId === vendorId);

const handleSelect = (vendor: Vendor) => {
  // Always confirms in a pop-up.
  sub.requestAddBrand({
    id: vendor.id,
    name: vendor.name,
    rating: vendor.rating,
    specialty: vendor.specialty,
    color: vendor.color,
    avatar: vendor.avatar,
  });
};
</script>

<template>
  <div class="min-h-screen bg-[#f7fcff] text-[#1a1a28]" style="font-family: 'Century Gothic', CenturyGothic, AppleGothic, sans-serif">
    <UniversalSidebar />
    <ActivityLimitModal />

    <div
      class="mx-auto grid max-w-[1320px] gap-6 px-5 pt-6 pb-28 sm:px-8 sm:pt-8 lg:gap-8 lg:py-10 lg:pb-14 lg:pl-[104px] lg:pr-10 lg:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[200px_minmax(0,1fr)_260px] 2xl:max-w-[1600px] 2xl:gap-7 2xl:py-12 2xl:grid-cols-[280px_minmax(0,1fr)_280px]"
    >
      <!-- Navigation Sidebar -->
      <aside class="hidden lg:block">
        <div class="sticky top-8 space-y-6">
          <!-- Experience Themes filter -->
          <div class="bg-white p-5 shadow-[0_12px_36px_rgba(28,118,155,.07)]" style="border-radius: 20px 20px 64px 20px">
            <span class="text-sm font-extrabold text-[#1a1a28]">Experience Themes</span>
            <div class="mt-3 space-y-2">
              <button
                v-for="theme in themeCategories"
                :key="theme.id"
                type="button"
                :class="[
                  'flex w-full items-center justify-between rounded-brand-sm px-3 py-2 text-left text-xs font-bold transition',
                  selectedTheme === theme.id ? 'bg-[#1aa8d6] text-white' : 'text-[#717182] hover:bg-[#e8f9ff]',
                ]"
                @click="selectedTheme = theme.id"
              >
                <span class="flex items-center gap-2">
                  <span>{{ theme.symbol }}</span>
                  <span>{{ theme.name }}</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      <!-- Main Content Area -->
      <main class="min-w-0">
        <!-- Mobile view subscription entitlement header -->
        <div class="lg:hidden mb-6">
          <SubscriptionEntitlementHeader variant="horizontal" />
        </div>

        <header class="overflow-hidden bg-white p-6 shadow-[0_16px_42px_rgba(28,118,155,.08)]" style="border-radius: 20px 20px 64px 20px">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 class="text-3xl font-extrabold leading-tight">Choose your brands</h1>
              <p class="mt-1.5 text-sm text-[#717182]">Picked for your team by Acumen AI.</p>
            </div>

            <div class="rounded-brand-sm bg-[#e8f9ff] px-4 py-2 text-xs font-bold text-[#147c9e]">1 Brand Entitlement</div>
          </div>

          <!-- Search Input & Acumen AI Filter Toggle -->
          <div class="mt-5 flex flex-wrap items-center gap-3">
            <div
              class="flex flex-1 items-center gap-3 rounded-[16px_16px_40px_16px] border border-[#33c4f0]/20 bg-[#f8fdff] px-4 py-3 text-sm text-[#717182]"
            >
              <PhMagnifyingGlass :size="17" />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search service brands, experience themes, or ask Acumen AI..."
                class="w-full bg-transparent text-sm text-[#1a1a28] outline-none placeholder:text-[#717182]"
              />
              <button v-if="searchQuery" type="button" class="text-xs text-[#717182] hover:text-[#1a1a28]" @click="searchQuery = ''">
                Clear
              </button>
            </div>

            <button
              type="button"
              :aria-pressed="showAiOnly"
              title="Only show brands Acumen AI rates as a 95%+ match"
              :class="[
                'inline-flex h-[46px] items-center gap-2 rounded-brand px-4 text-xs font-extrabold transition',
                showAiOnly
                  ? 'bg-[#7c4dff] text-white shadow-[0_8px_20px_rgba(124,77,255,.28)] hover:bg-[#6a3cf0]'
                  : 'bg-[#f4f0ff] text-[#6a3cf0] hover:bg-[#ebe4ff]',
              ]"
              @click="showAiOnly = !showAiOnly"
            >
              <PhCheck v-if="showAiOnly" :size="14" weight="bold" />
              <PhSparkle v-else :size="14" weight="fill" />
              Top matches 95%+
            </button>
          </div>

        </header>

        <!-- Category Subheader -->
        <div class="mt-6 flex items-center justify-between">
          <div>
            <h2 class="text-lg font-extrabold text-[#1a1a28]">{{ activeThemeObj ? activeThemeObj.name : 'All Brands' }}</h2>
            <p class="text-xs text-[#717182]">
              {{ activeThemeObj?.description || 'Select a service brand to access its included activities.' }}
            </p>
          </div>
          <span class="text-xs font-bold text-[#717182]">{{ filteredVendors.length }} brands</span>
        </div>

        <!-- Service Brands Grid -->
        <section class="mt-4 grid gap-6 sm:grid-cols-1">
          <article
            v-for="vendor in filteredVendors"
            :key="vendor.id"
            class="overflow-hidden bg-white shadow-[0_12px_36px_rgba(28,118,155,.07)] transition hover:shadow-[0_18px_48px_rgba(28,118,155,.12)]"
            style="border-radius: 20px 20px 64px 20px"
          >
            <!-- Brand Cover Photo Banner -->
            <div class="relative h-44 w-full overflow-hidden bg-gray-100">
              <ImageWithFallback
                :src="vendor.image"
                :alt="vendor.name"
                class="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-[#1a1a28]/80 via-[#1a1a28]/30 to-transparent"></div>

              <div class="absolute bottom-4 left-6 right-6 flex items-center gap-3">
                <div
                  class="grid h-12 w-12 shrink-0 place-items-center bg-white text-2xl shadow-md"
                  style="border-radius: 14px 14px 22px 14px"
                >
                  {{ vendor.avatar }}
                </div>
                <div class="min-w-0">
                  <p class="text-[10px] font-extrabold uppercase tracking-[.14em] text-white/70">{{ vendor.theme }}</p>
                  <h3 class="truncate text-xl font-extrabold text-white">{{ vendor.name }}</h3>
                </div>
              </div>
            </div>

            <!-- Brand Body Info & Actions -->
            <div class="p-6">
              <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <div class="flex items-center gap-2 text-xs font-bold text-[#717182]">
                    <div class="flex items-center gap-1 text-amber-500 font-extrabold">
                      <PhStar :size="14" weight="fill" class="text-amber-400" />
                      <span>{{ vendor.rating }}</span>
                    </div>
                    <span>•</span>
                    <span>{{ vendor.location }}</span>
                    <span>•</span>
                    <span
                      class="inline-flex items-center gap-1 font-extrabold text-purple-600"
                      title="Acumen Insight: matches Explorer &amp; Original personality profiles"
                    >
                      <PhSparkle :size="12" weight="fill" />
                      {{ aiMatchScore(vendor.id) }}% match
                    </span>
                  </div>
                  <p class="mt-1.5 text-sm leading-6 text-[#414153]">{{ vendor.specialty }}</p>
                </div>

                <div class="flex shrink-0 flex-row items-center gap-2">
                  <NuxtLink
                    :to="`/discover/providers/${vendor.id}`"
                    class="inline-flex h-9 items-center justify-center rounded-brand-sm border border-[#d9e6ea] bg-white px-4 text-xs font-bold text-[#414153] no-underline transition hover:border-[#1a1a28]/30 hover:text-[#1a1a28]"
                  >
                    View brand
                  </NuxtLink>
                  <span
                    v-if="sub.isBrandSelected(vendor.id)"
                    class="inline-flex h-9 items-center justify-center gap-1.5 rounded-brand-sm bg-[#10b981]/10 px-4 text-xs font-extrabold text-[#059669]"
                  >
                    <PhCheck :size="14" weight="bold" /> In your plan
                  </span>
                  <HintTooltip v-else :text="sub.addBrandBlockReason(vendor.id)">
                    <button
                      type="button"
                      :disabled="!sub.canAddBrand"
                      class="inline-flex h-9 items-center justify-center rounded-brand-sm bg-[#1aa8d6] px-5 text-xs font-extrabold text-white transition hover:bg-[#1592bb] disabled:cursor-not-allowed disabled:bg-[#eef2f5] disabled:text-[#a0a4b0]"
                      @click="handleSelect(vendor)"
                    >
                      Add to plan
                    </button>
                  </HintTooltip>
                </div>
              </div>

              <!-- Included services: a quiet summary, the brand stays the focus -->
              <NuxtLink
                :to="`/discover/providers/${vendor.id}`"
                class="group mt-5 flex items-center gap-3 border-t border-[#33c4f0]/12 pt-4 no-underline"
              >
                <div class="flex shrink-0 -space-x-2">
                  <span
                    v-for="act in vendorActivities(vendor.id).slice(0, 3)"
                    :key="act.id"
                    class="h-8 w-8 overflow-hidden rounded-brand-sm border-2 border-white bg-[#e8f9ff] shadow-sm"
                  >
                    <ImageWithFallback :src="act.image" :alt="act.name" class="h-full w-full object-cover" />
                  </span>
                </div>
                <p class="min-w-0 flex-1 truncate text-xs text-[#5b6472]">
                  <span class="font-semibold text-[#1a1a28]">{{ vendorActivities(vendor.id).length }} services</span>
                  · {{ vendorActivities(vendor.id).map((a) => a.name).join(', ') }}
                </p>
                <PhCaretRight :size="14" class="shrink-0 text-[#a0a4b0] transition group-hover:translate-x-0.5 group-hover:text-[#147c9e]" />
              </NuxtLink>
            </div>
          </article>
        </section>
      </main>

      <!-- Right Sidebar Filters & Acumen AI Curator -->
      <aside class="min-w-0 lg:col-start-2 xl:col-start-auto">
        <div class="sticky top-8 space-y-6">
          <PlanSummaryCard compact />
        </div>
      </aside>
    </div>
  </div>
</template>
