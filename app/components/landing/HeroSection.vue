<script setup lang="ts">
import { PhArrowRight, PhSparkle } from '@phosphor-icons/vue';

const emit = defineEmits<{ openRegister: [] }>();
</script>

<template>
  <section
    id="hero"
    :style="{
      minHeight: 'min(100vh, 966px)',
      position: 'relative',
      overflow: 'hidden',
      background: 'linear-gradient(160deg, #F0FBFF 0%, #ffffff 50%, #F8F0FF 100%)',
      display: 'flex',
      alignItems: 'center',
      paddingTop: '6rem',
    }"
  >
    <div class="max-w-6xl mx-auto px-6 w-full" :style="{ position: 'relative', zIndex: 1 }">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <!-- Left: Text content -->
        <div>
          <!-- Acumen badge -->
          <Motion
            :initial="{ opacity: 0, y: 20 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.5 }"
            class="mb-6"
          >
            <div
              :style="{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.4rem 1.1rem',
                borderRadius: 'var(--radius-brand-sm)',
                background: 'rgba(51,196,240,0.1)',
                border: '1px solid rgba(51,196,240,0.3)',
              }"
            >
              <PhSparkle :size="14" color="#33C4F0" />
              <span :style="{ fontSize: '0.8125rem', fontWeight: 700, color: '#1AB0DC', letterSpacing: '0.05em' }">
                Powered by Acumen AI
              </span>
            </div>
          </Motion>

          <!-- Headline -->
          <Motion
            as="h1"
            :initial="{ opacity: 0, y: 30 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.6, delay: 0.1 }"
            :style="{
              fontSize: 'clamp(2.5rem, 5.5vw, 4.2rem)',
              fontWeight: 800,
              lineHeight: 1.1,
              color: '#1A1A28',
              marginBottom: '1.25rem',
              letterSpacing: '-0.02em',
            }"
          >
            Be Anything <br />
            <span class="gradient-text">But Square</span>
          </Motion>

          <!-- Description -->
          <Motion
            as="p"
            :initial="{ opacity: 0, y: 20 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.6, delay: 0.2 }"
            :style="{ fontSize: '1.15rem', fontWeight: 500, color: '#4A5568', marginBottom: '2rem', lineHeight: 1.6 }"
          >
            Creative employee engagement solutions, activities, and learning plans for corporate and individuals.
          </Motion>

          <!-- CTA buttons -->
          <Motion
            class="flex flex-wrap items-center gap-3"
            :initial="{ opacity: 0, y: 20 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.6, delay: 0.3 }"
          >
            <button
              :style="{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.625rem',
                padding: '0.875rem 2rem',
                borderRadius: 'var(--radius-brand)',
                fontSize: '1rem',
                fontWeight: 700,
                color: '#ffffff',
                border: 'none',
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #33C4F0 0%, #1A8EBF 100%)',
                boxShadow: '0 8px 28px rgba(51,196,240,0.45)',
                transition: 'all 0.25s ease',
              }"
              @click="emit('openRegister')"
              @mouseenter="applyStyles($event, { transform: 'translateY(-2px)', boxShadow: '0 12px 36px rgba(51,196,240,0.55)' })"
              @mouseleave="applyStyles($event, { transform: 'translateY(0)', boxShadow: '0 8px 28px rgba(51,196,240,0.45)' })"
            >
              Register Now
              <PhArrowRight :size="18" />
            </button>

            <NuxtLink
              to="/test"
              :style="{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.875rem 1.5rem',
                borderRadius: 'var(--radius-brand)',
                fontSize: '0.95rem',
                fontWeight: 600,
                color: '#2A2A3A',
                textDecoration: 'none',
                background: 'rgba(51,196,240,0.1)',
                border: '1.5px solid rgba(51,196,240,0.3)',
                transition: 'all 0.25s ease',
              }"
              @mouseenter="applyStyles($event, { background: 'rgba(51,196,240,0.2)' })"
              @mouseleave="applyStyles($event, { background: 'rgba(51,196,240,0.1)' })"
            >
              Creativity Test
            </NuxtLink>
          </Motion>
        </div>

        <!-- Right: Kaleidoscope visual -->
        <div class="flex justify-center items-center" :style="{ position: 'relative' }">
          <!-- Main kaleidoscope image -->
          <Motion
            class="float-animation"
            :style="{ position: 'relative', zIndex: 1 }"
            :initial="{ opacity: 0, scale: 0.85 }"
            :animate="{ opacity: 1, scale: 1 }"
            :transition="{ duration: 0.8, delay: 0.3 }"
          >
            <ImageWithFallback
              :src="images.kaleidoscopeDrop"
              alt="CreativeSelf identity — a kaleidoscope of creative personalities"
              :style="{
                width: 'clamp(280px, 42vw, 480px)',
                height: 'auto',
                objectFit: 'contain',
                filter: 'drop-shadow(0 24px 48px rgba(51,196,240,0.25))',
              }"
            />
          </Motion>
        </div>
      </div>
    </div>

  </section>
</template>
