<script setup lang="ts">
import {
  PhChartBar,
  PhBuildings,
  PhClipboardText,
  PhFileText,
  PhFolders,
  PhSquaresFour,
  PhSignOut,
  PhGear,
  PhShieldCheck,
  PhUsers,
} from '@phosphor-icons/vue';
import type { AdminSection } from '~/data/adminData';

defineProps<{ section: AdminSection }>();

const nav = [
  { id: 'overview', label: 'Overview', icon: PhSquaresFour },
  { id: 'clients', label: 'Clients', icon: PhBuildings },
  { id: 'vendors', label: 'Vendors', icon: PhShieldCheck },
  { id: 'content', label: 'Feed moderation', icon: PhFileText },
  { id: 'categories', label: 'Categories', icon: PhFolders },
  { id: 'users', label: 'Users', icon: PhUsers },
  { id: 'reports', label: 'Reports', icon: PhChartBar },
  { id: 'audit', label: 'Audit log', icon: PhClipboardText },
] as const;

</script>

<template>
  <aside
    class="fixed inset-x-0 bottom-0 z-40 flex h-16 flex-row items-center gap-1 border-t border-[#dbe2e5] bg-white/95 px-3 shadow-[4px_0_20px_rgba(28,118,155,.04)] backdrop-blur lg:inset-x-auto lg:inset-y-0 lg:left-0 lg:h-auto lg:w-[60px] lg:flex-col lg:gap-0 lg:border-r lg:border-t-0 lg:px-0 lg:py-6"
  >
    <NuxtLink to="/" title="CreativeSelf Home" aria-label="CreativeSelf Home" class="hidden h-10 w-10 shrink-0 place-items-center transition-transform lg:grid hover:scale-105">
      <ImageWithFallback :src="images.logo" alt="CreativeSelf Logo" class="h-full w-full object-contain" />
    </NuxtLink>
    <nav class="flex min-w-0 flex-1 flex-row items-center justify-around gap-1 overflow-x-auto lg:mt-10 lg:flex-none lg:flex-col lg:justify-start lg:gap-2 lg:overflow-visible" aria-label="Admin navigation">
      <NuxtLink
        v-for="item in nav"
        :key="item.id"
        :to="item.id === 'overview' ? '/admin' : `/admin/${item.id}`"
        :title="item.label"
        :aria-label="item.label"
        :class="[
          'grid h-9 w-9 shrink-0 place-items-center rounded-brand-sm transition',
          section === item.id ? 'bg-[#1aa8d6] text-white' : 'text-[#717182] hover:bg-[#e8f9ff] hover:text-[#1a1a28]',
        ]"
      >
        <component :is="item.icon" :size="16" />
      </NuxtLink>
    </nav>
    <div class="relative flex shrink-0 flex-row items-center gap-1 lg:mt-auto lg:flex-col lg:gap-3">
      <button type="button" title="Settings" class="grid h-10 w-10 shrink-0 place-items-center rounded-brand-sm text-[#717182] transition hover:bg-[#e8f9ff]">
        <PhGear :size="18" />
      </button>
      <NuxtLink to="/" title="Log out" class="grid h-10 w-10 shrink-0 place-items-center rounded-brand-sm text-[#717182] transition hover:bg-[#1aa8d6] hover:text-white">
        <PhSignOut :size="18" />
      </NuxtLink>
      <RoleSwitcher active-role="admin" />
    </div>
  </aside>
</template>
