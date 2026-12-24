<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import PupilLogo from '@/components/PupilLogo.vue'
import type { ViewId } from '@/components/SideRail.vue'
import { t, type Cle } from '@/i18n'

interface TourStep {
  target: string
  view: ViewId
  waitForView?: ViewId
  tryIt?: boolean
  titleKey: Cle
  bodyKey: Cle
}

const STEPS: TourStep[] = [
  { target: 'shapes', view: 'personnaliser', tryIt: true, titleKey: 'tour.step1Title', bodyKey: 'tour.step1Body' },
  { target: 'material', view: 'personnaliser', tryIt: true, titleKey: 'tour.stepMaterialTitle', bodyKey: 'tour.stepMaterialBody' },
  { target: 'expressions', view: 'personnaliser', tryIt: true, titleKey: 'tour.step2Title', bodyKey: 'tour.step2Body' },
  { target: 'color', view: 'personnaliser', tryIt: true, titleKey: 'tour.step3Title', bodyKey: 'tour.step3Body' },
  { target: 'eye-color', view: 'personnaliser', tryIt: true, titleKey: 'tour.step4Title', bodyKey: 'tour.step4Body' },
  { target: 'bg-color', view: 'personnaliser', tryIt: true, titleKey: 'tour.stepBgColorTitle', bodyKey: 'tour.stepBgColorBody' },
  { target: 'eye-size', view: 'personnaliser', tryIt: true, titleKey: 'tour.step5Title', bodyKey: 'tour.step5Body' },
  { target: 'export-bar', view: 'personnaliser', titleKey: 'tour.step6Title', bodyKey: 'tour.step6Body' },
  {
    target: 'rail-animations',
    view: 'personnaliser',
    waitForView: 'animations',
    titleKey: 'tour.step7Title',
    bodyKey: 'tour.step7Body'
  },
  { target: 'anim-panel', view: 'animations', tryIt: true, titleKey: 'tour.step8Title', bodyKey: 'tour.step8Body' },
  { target: 'timeline', view: 'animations', tryIt: true, titleKey: 'tour.step9Title', bodyKey: 'tour.step9Body' },
  {
    target: 'rail-animations3d',
    view: 'animations',
    waitForView: 'animations3d',
    titleKey: 'tour.stepAnim3dNavTitle',
    bodyKey: 'tour.stepAnim3dNavBody'
  },
  {
    target: 'anim3d-panel',
    view: 'animations3d',
    tryIt: true,
    titleKey: 'tour.stepAnim3dPanelTitle',
    bodyKey: 'tour.stepAnim3dPanelBody'
  },
  {
    target: 'rail-code',
    view: 'animations3d',
    waitForView: 'code',
    titleKey: 'tour.step10Title',
    bodyKey: 'tour.step10Body'
  },
  { target: 'code-bar', view: 'code', tryIt: true, titleKey: 'tour.step11Title', bodyKey: 'tour.step11Body' },
  {
    target: 'rail-reglages',
    view: 'code',
    waitForView: 'reglages',
    titleKey: 'tour.step12Title',
    bodyKey: 'tour.step12Body'
  },
  { target: 'settings', view: 'reglages', tryIt: true, titleKey: 'tour.step13Title', bodyKey: 'tour.step13Body' }
]

const open = defineModel<boolean>('open', { required: true })
const view = defineModel<ViewId>('view', { required: true })
const props = withDefaults(defineProps<{ showWelcome?: boolean }>(), { showWelcome: true })
const emit = defineEmits<{ finish: [] }>()

const welcomeOpen = ref(false)
const stepIndex = ref(0)
const rect = ref<{ left: number; top: number; width: number; height: number } | null>(null)
const cardEl = ref<HTMLElement | null>(null)
const vw = ref(window.innerWidth)
const vh = ref(window.innerHeight)

const current = computed(() => STEPS[stepIndex.value]!)
const isLast = computed(() => stepIndex.value === STEPS.length - 1)

const backdropStyle = computed(() => {
  const r = rect.value
  if (!r || r.width <= 0 || r.height <= 0) return undefined
  const l = Math.round(r.left)
  const t = Math.round(r.top)
  const w = Math.round(r.width)
  const h = Math.round(r.height)
  const ri = l + w
  const b = t + h
  const rad = Math.min(14, Math.floor(w / 2), Math.floor(h / 2))
  const outer = `M 0 0 H ${vw.value} V ${vh.value} H 0 Z`
  const inner = `M ${l + rad} ${t} H ${ri - rad} A ${rad} ${rad} 0 0 1 ${ri} ${t + rad} V ${b - rad} A ${rad} ${rad} 0 0 1 ${ri - rad} ${b} H ${l + rad} A ${rad} ${rad} 0 0 1 ${l} ${b - rad} V ${t + rad} A ${rad} ${rad} 0 0 1 ${l + rad} ${t} Z`
  return {
    clipPath: `path(evenodd, "${outer} ${inner}")`
  }
})

function measure() {
  vw.value = window.innerWidth
  vh.value = window.innerHeight
  if (!open.value) {
    rect.value = null
    return
  }
  const el = document.querySelector(`[data-tour="${current.value.target}"]`) as HTMLElement | null
  if (!el) {
    rect.value = null
    return
  }
  const r = el.getBoundingClientRect()
  const pad = 8
  const top = Math.min(vh.value - 8, Math.max(8, r.top - pad))
  const bottom = Math.max(8, Math.min(vh.value - 8, r.bottom + pad))
  const left = Math.min(vw.value - 8, Math.max(8, r.left - pad))
  const right = Math.max(8, Math.min(vw.value - 8, r.right + pad))
  rect.value = {
    left,
    top,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top)
  }
}

let settleTimers: ReturnType<typeof setTimeout>[] = []
let scrollAnimRaf = 0
let scrollRaf = 0

function clearSettleTimers() {
  for (const id of settleTimers) clearTimeout(id)
  settleTimers = []
  if (scrollAnimRaf) {
    cancelAnimationFrame(scrollAnimRaf)
    scrollAnimRaf = 0
  }
  if (scrollRaf) {
    cancelAnimationFrame(scrollRaf)
    scrollRaf = 0
  }
}

function findScrollParent(el: HTMLElement): HTMLElement | null {
  let node: HTMLElement | null = el.parentElement
  while (node && node !== document.body) {
    const style = getComputedStyle(node)
    if (
      (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 2
    ) {
      return node
    }
    node = node.parentElement
  }
  return null
}

function smoothScrollIntoView(el: HTMLElement) {
  const scroller = findScrollParent(el)
  const targetRect = el.getBoundingClientRect()
  let startTop = 0
  let targetTop = 0

  if (scroller) {
    const scrollerRect = scroller.getBoundingClientRect()
    const offsetInScroller = targetRect.top - scrollerRect.top + scroller.scrollTop
    const desired = offsetInScroller - (scroller.clientHeight - targetRect.height) / 2
    const maxScroll = scroller.scrollHeight - scroller.clientHeight
    startTop = scroller.scrollTop
    targetTop = Math.max(0, Math.min(maxScroll, desired))
  } else {
    const desired = window.scrollY + targetRect.top - (window.innerHeight - targetRect.height) / 2
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight
    startTop = window.scrollY
    targetTop = Math.max(0, Math.min(maxScroll, desired))
  }

  const delta = targetTop - startTop
  if (Math.abs(delta) < 4) {
    measure()
    return
  }

  const duration = 360
  const startTime = performance.now()
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

  function step(now: number) {
    const p = Math.min(1, (now - startTime) / duration)
    const nextTop = startTop + delta * ease(p)
    if (scroller) scroller.scrollTop = nextTop
    else window.scrollTo(0, nextTop)
    measure()
    if (p < 1) {
      scrollAnimRaf = requestAnimationFrame(step)
    } else {
      scrollAnimRaf = 0
      measure()
    }
  }
  scrollAnimRaf = requestAnimationFrame(step)
}

function onScroll() {
  if (!open.value || welcomeOpen.value || scrollAnimRaf) return
  if (scrollRaf) return
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = 0
    measure()
  })
}

function onTransitionEnd() {
  if (!open.value || welcomeOpen.value || scrollAnimRaf) return
  measure()
}

async function syncStep() {
  if (!open.value || welcomeOpen.value) return
  if (view.value !== current.value.view) {
    view.value = current.value.view
  }
  clearSettleTimers()
  await nextTick()
  const el = document.querySelector(`[data-tour="${current.value.target}"]`) as HTMLElement | null
  if (el) {
    smoothScrollIntoView(el)
  }
  measure()
  // Re-measure across CSS panel transitions (which can last ~600-800ms)
  const remeasure = () => {
    const target = document.querySelector(`[data-tour="${current.value.target}"]`) as HTMLElement | null
    if (target && !scrollAnimRaf) smoothScrollIntoView(target)
    measure()
  }
  settleTimers.push(
    setTimeout(remeasure, 150),
    setTimeout(remeasure, 350),
    setTimeout(remeasure, 550),
    setTimeout(remeasure, 850)
  )
}

watch(open, (on) => {
  if (on) {
    stepIndex.value = 0
    if (props.showWelcome) {
      welcomeOpen.value = true
      rect.value = null
    } else {
      welcomeOpen.value = false
      syncStep()
    }
  } else {
    welcomeOpen.value = false
  }
})

function beginSteps() {
  welcomeOpen.value = false
  syncStep()
}

watch(stepIndex, syncStep)

watch(view, (v) => {
  if (!open.value) return
  if (current.value.waitForView === v && !isLast.value) {
    stepIndex.value++
  }
})

function next() {
  if (current.value.waitForView) return
  if (isLast.value) finish()
  else stepIndex.value++
}

function prev() {
  if (stepIndex.value > 0) stepIndex.value--
}

function finish() {
  open.value = false
  emit('finish')
}

function onKey(e: KeyboardEvent) {
  if (!open.value) return
  if (e.key === 'Escape') finish()
  else if (welcomeOpen.value && e.key === 'Enter') beginSteps()
  else if (!welcomeOpen.value && e.key === 'ArrowRight' && !current.value.waitForView) next()
  else if (!welcomeOpen.value && e.key === 'ArrowLeft') prev()
}

onMounted(() => {
  window.addEventListener('resize', measure)
  window.addEventListener('scroll', onScroll, true)
  window.addEventListener('transitionend', onTransitionEnd, true)
  window.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  clearSettleTimers()
  window.removeEventListener('resize', measure)
  window.removeEventListener('scroll', onScroll, true)
  window.removeEventListener('transitionend', onTransitionEnd, true)
  window.removeEventListener('keydown', onKey)
})

/** Position the tooltip card cleanly next to the spotlight without leaving the screen. */
const cardStyle = computed(() => {
  const r = rect.value
  const cardW = Math.min(320, vw.value - 24)
  const cardH = cardEl.value?.offsetHeight ?? 190
  if (!r) {
    return {
      width: `${cardW}px`,
      left: `${(vw.value - cardW) / 2}px`,
      top: `${(vh.value - cardH) / 2}px`
    }
  }
  const gap = 14
  let left = r.left
  let top = r.top + r.height + gap

  // Try placing to the left of wide right-side panels
  if (r.left > cardW + gap + 16 && r.height > vh.value * 0.45) {
    left = r.left - cardW - gap
    top = Math.min(Math.max(16, r.top + 24), vh.value - cardH - 16)
  } else if (r.left + r.width + gap + cardW < vw.value - 12 && r.height > vh.value * 0.45) {
    // Place to the right of left-side rail / settings panel
    left = r.left + r.width + gap
    top = Math.min(Math.max(16, r.top + 24), vh.value - cardH - 16)
  } else {
    // Above or below
    if (top + cardH > vh.value - 12) {
      top = Math.max(12, r.top - cardH - gap)
    }
    left = Math.min(Math.max(12, r.left + r.width / 2 - cardW / 2), vw.value - cardW - 12)
  }

  return {
    width: `${cardW}px`,
    left: `${Math.round(left)}px`,
    top: `${Math.round(top)}px`
  }
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="pointer-events-none fixed inset-0 z-40"
      role="dialog"
      :aria-modal="welcomeOpen ? 'true' : 'false'"
      :aria-label="welcomeOpen ? t('tour.welcomeTitle') : t(current.titleKey)"
    >
      <!-- Initial welcome popup introducing Pupil and asking to start the tour -->
      <template v-if="welcomeOpen">
        <div class="pointer-events-auto fixed inset-0 bg-[#0a0e18]/60 backdrop-blur-[4px]" />
        <div class="pointer-events-auto fixed inset-0 flex items-center justify-center p-4">
          <div class="w-full max-w-md rounded-2xl border border-[var(--line)] bg-white p-6 text-[var(--ink)] shadow-2xl">
            <div class="flex items-center justify-between">
              <PupilLogo :size="28" />
              <button
                type="button"
                class="cursor-pointer text-xs text-[var(--muted)] transition hover:text-[var(--ink)]"
                @click="finish"
              >
                {{ t('tour.skip') }}
              </button>
            </div>

            <h2 class="mt-4 text-lg font-semibold">{{ t('tour.welcomeTitle') }}</h2>
            <p class="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
              {{ t('tour.welcomeBody') }}
            </p>

            <ul class="mt-4 space-y-2 rounded-xl bg-black/[0.03] p-3.5 text-xs text-[var(--ink)]">
              <li class="flex items-start gap-2">
                <span class="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
                <span>{{ t('tour.welcomeBullet1') }}</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
                <span>{{ t('tour.welcomeBullet2') }}</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
                <span>{{ t('tour.welcomeBullet3') }}</span>
              </li>
            </ul>

            <p class="mt-4 text-xs font-medium text-[var(--ink)]">{{ t('tour.welcomeAsk') }}</p>

            <div class="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                class="h-9 cursor-pointer rounded-xl px-3.5 text-xs font-medium text-[var(--muted)] transition hover:bg-black/5 hover:text-[var(--ink)]"
                @click="finish"
              >
                {{ t('tour.noThanks') }}
              </button>
              <button
                type="button"
                class="h-9 cursor-pointer rounded-xl bg-[var(--ink)] px-4 text-xs font-medium text-[var(--paper)] transition hover:opacity-90"
                @click="beginSteps"
              >
                {{ t('tour.startTour') }}
              </button>
            </div>
          </div>
        </div>
      </template>

      <template v-else>
      <!-- Single-layer blurred dark backdrop with evenodd clip-path cutout (no seams, 100% hollow & clickable) -->
      <div
        class="pointer-events-auto fixed inset-0 bg-[#0a0e18]/60 backdrop-blur-[4px]"
        :style="backdropStyle"
      />

      <!-- Crisp highlight ring around the hollow spotlight -->
      <div
        v-if="rect && rect.width > 0 && rect.height > 0"
        class="pointer-events-none fixed rounded-[14px] ring-2 ring-white/95 shadow-[0_0_0_2px_rgba(14,21,38,0.25)]"
        :style="{
          left: `${Math.round(rect.left)}px`,
          top: `${Math.round(rect.top)}px`,
          width: `${Math.round(rect.width)}px`,
          height: `${Math.round(rect.height)}px`
        }"
      />

      <!-- Floating explanation card -->
      <div
        ref="cardEl"
        class="pointer-events-auto fixed rounded-2xl border border-[var(--line)] bg-white p-4 text-[var(--ink)] shadow-2xl transition-[left,top] duration-200 ease-out"
        :style="cardStyle"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="text-[11px] font-semibold tracking-wide text-[var(--muted)] uppercase">
              {{ t('tour.stepOf', { current: stepIndex + 1, total: STEPS.length }) }}
            </span>
            <span
              v-if="current.tryIt"
              class="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-700"
            >
              {{ t('tour.tryIt') }}
            </span>
          </div>
          <button
            type="button"
            class="cursor-pointer text-xs text-[var(--muted)] transition hover:text-[var(--ink)]"
            @click="finish"
          >
            {{ t('tour.skip') }}
          </button>
        </div>

        <h3 class="mt-1.5 text-sm font-semibold">{{ t(current.titleKey) }}</h3>
        <p class="mt-1 text-xs leading-relaxed text-[var(--muted)]">{{ t(current.bodyKey) }}</p>

        <div class="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            :disabled="stepIndex === 0"
            class="h-8 cursor-pointer rounded-lg px-2.5 text-xs font-medium text-[var(--muted)] transition hover:bg-black/5 hover:text-[var(--ink)] disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent"
            @click="prev"
          >
            {{ t('tour.back') }}
          </button>

          <span
            v-if="current.waitForView"
            class="rounded-lg bg-black/5 px-2.5 py-1.5 text-[11px] font-medium text-[var(--ink)]"
          >
            {{ t('tour.clickToContinue') }}
          </span>
          <button
            v-else
            type="button"
            class="h-8 cursor-pointer rounded-lg bg-[var(--ink)] px-3.5 text-xs font-medium text-[var(--paper)] transition hover:opacity-90"
            @click="next"
          >
            {{ isLast ? t('tour.done') : t('tour.next') }}
          </button>
        </div>
      </div>
      </template>
    </div>
  </Teleport>
</template>
