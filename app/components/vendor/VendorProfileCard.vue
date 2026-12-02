<script setup lang="ts">
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <div class="sticky top-8 overflow-hidden [text-shadow:0_1px_2px_rgba(0,70,110,.28)] p-5 text-white shadow-[0_16px_40px_rgba(26,150,212,.20)]" style="border-radius: 20px 20px 64px 20px; background: radial-gradient(270px circle at calc(100% + 30px) calc(100% + 30px), rgba(255,247,174,1) 0%, rgba(255,247,174,.6) 35%, rgba(255,247,174,.2) 65%, rgba(255,247,174,0) 100%), linear-gradient(150deg, #1a96d4 0%, #2fa3c8 50%, #3aa8b0 100%)">
    <p class="text-xs font-bold uppercase tracking-[.14em] text-white/95">Your provider studio</p>
    <div class="mt-5 grid h-16 w-16 place-items-center rounded-[22px_22px_32px_22px] bg-[#ef4444] text-3xl">🎨</div>
    <p class="mt-5 text-2xl font-extrabold">Studio Lumen</p>
    <p class="mt-2 text-sm font-bold text-[#fff7ae]">Heart of Art</p>
    <p class="mt-4 text-sm leading-6 text-white">Thoughtful art experiences for teams that need more colour in their week.</p>
    <!-- Optional actions (e.g. "Create a service") -->
    <slot />
    <div class="mt-7 border-t border-white/20 pt-5">
      <p class="text-xs font-bold text-white/95">PROFILE HEALTH</p>
      <p class="mt-2 text-sm font-bold">Complete · ready to discover</p>
    </div>
  </div>
</template>
