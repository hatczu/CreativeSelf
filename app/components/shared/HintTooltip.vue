<script setup lang="ts">
/**
 * Wraps a (usually disabled) control and shows `text` on hover or keyboard focus.
 * Disabled buttons don't receive pointer events, so the wrapper carries the hover and focus.
 */
withDefaults(defineProps<{ text?: string | null; align?: 'left' | 'right' | 'center' }>(), { text: null, align: 'right' });
</script>

<template>
  <span v-if="text" class="group/tip relative inline-flex" tabindex="0" :aria-label="text">
    <slot />
    <span
      role="tooltip"
      :class="[
        'pointer-events-none absolute bottom-full z-30 mb-2 w-max max-w-[240px] rounded-brand-sm bg-white px-3 py-2 text-[11px] font-medium leading-4 text-[#1a1a28] opacity-0 shadow-[0_10px_28px_rgba(28,118,155,.18)] ring-1 ring-[#1aa8d6]/15 transition group-hover/tip:opacity-100 group-focus/tip:opacity-100',
        align === 'right' ? 'right-0' : align === 'left' ? 'left-0' : 'left-1/2 -translate-x-1/2',
      ]"
    >
      {{ text }}
    </span>
  </span>
  <slot v-else />
</template>
