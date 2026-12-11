<script setup lang="ts">
import BloubBot from '@/components/BloubBot.vue'

withDefaults(
  defineProps<{
    /** Hauteur du texte en pixels ; le bot au-dessus du « i » suit a l'echelle. */
    size?: number
  }>(),
  {
    size: 28
  }
)
</script>

<template>
  <span
    class="inline-flex items-baseline leading-none tracking-[0.04em] text-[var(--ink)] select-none"
    :style="{
      fontFamily: `'DynaPuff', system-ui, sans-serif`,
      fontWeight: 700,
      fontSize: `${size}px`
    }"
    aria-label="Pupil"
  >
    <span>pup</span>
    <span class="relative mx-[0.06em] inline-block">
      <span>ı</span>
      <span
        class="pointer-events-none absolute left-[46%] -translate-x-1/2"
        :style="{ bottom: `${Math.round(size * 0.64)}px` }"
      >
        <BloubBot
          state="notify"
          shape="cercle"
          color="#17203a"
          :size="Math.round(size * 0.52)"
          :frozen-at="0.9"
        />
      </span>
    </span>
    <span>l</span>
  </span>
</template>
