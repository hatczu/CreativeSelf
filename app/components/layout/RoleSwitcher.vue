<script setup lang="ts">
import { ref, type Component } from 'vue';
import { PhArrowsLeftRight, PhCheck, PhDesktop, PhDeviceMobile, PhShieldCheck } from '@phosphor-icons/vue';

export type Role = 'client' | 'vendor' | 'admin' | 'mobile' | 'vendor-mobile';

defineProps<{ activeRole: Role }>();

const open = ref(false);

type Item = { label: string; path: string; role: Role; icon: Component };
const groups: { title: string; items: Item[] }[] = [
  {
    title: 'Client',
    items: [
      { label: 'Desktop', path: '/dashboard', role: 'client', icon: PhDesktop },
      { label: 'Mobile app', path: '/mobile', role: 'mobile', icon: PhDeviceMobile },
    ],
  },
  {
    title: 'Vendor',
    items: [
      { label: 'Desktop', path: '/vendor', role: 'vendor', icon: PhDesktop },
      { label: 'Mobile app', path: '/vendor/mobile', role: 'vendor-mobile', icon: PhDeviceMobile },
    ],
  },
  {
    title: 'Admin',
    items: [{ label: 'Workspace', path: '/admin', role: 'admin', icon: PhShieldCheck }],
  },
];
</script>

<template>
  <div class="relative">
    <button
      type="button"
      title="Switch workspace"
      aria-label="Switch workspace"
      :aria-expanded="open"
      :class="[
        'grid h-10 w-10 shrink-0 place-items-center rounded-brand-sm border border-[#33c4f0]/25 text-[#147c9e] transition hover:bg-[#e8f9ff]',
        open && 'bg-[#e8f9ff]',
      ]"
      @click="open = !open"
    >
      <PhArrowsLeftRight :size="17" />
    </button>

    <div v-if="open" class="fixed inset-0 z-40" @click="open = false" />

    <div
      v-if="open"
      class="absolute bottom-14 right-0 z-50 w-56 border border-[#33c4f0]/15 bg-white p-2 pb-5 shadow-[0_18px_48px_rgba(28,118,155,.16)] lg:bottom-0 lg:left-14 lg:right-auto"
      style="border-radius: 20px 20px 40px 20px"
    >
      <p class="px-2.5 pb-1 pt-1.5 text-[10px] font-extrabold uppercase tracking-[.14em] text-[#717182]">
        Switch workspace
      </p>
      <div v-for="(group, i) in groups" :key="group.title" :class="i > 0 && 'mt-1 border-t border-[#33c4f0]/12 pt-1'">
        <p class="px-2.5 pb-0.5 pt-1.5 text-[11px] font-extrabold text-[#1a1a28]">{{ group.title }}</p>
        <NuxtLink
          v-for="item in group.items"
          :key="item.role"
          :to="item.path"
          :class="[
            'flex items-center gap-2.5 rounded-brand-sm px-2.5 py-1.5 text-sm font-bold no-underline transition',
            activeRole === item.role ? 'bg-[#e8f9ff] text-[#147c9e]' : 'text-[#4b5560] hover:bg-[#f3f9fb] hover:text-[#1a1a28]',
          ]"
          @click="open = false"
        >
          <component :is="item.icon" :size="16" class="shrink-0" />
          <span class="flex-1">{{ item.label }}</span>
          <PhCheck v-if="activeRole === item.role" :size="14" weight="bold" />
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
