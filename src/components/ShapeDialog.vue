<script setup lang="ts">
import { useTemplateRef } from 'vue'
import BotTile from '@/components/BotTile.vue'
import { SHAPES, type CustomShape } from '@/bot/skins'
import { POSES, type StateId } from '@/bot/states'
import { t } from '@/i18n'
import { useModalDialog } from '@/ui/useModalDialog'

/**
 * Modale de choix de forme a l'ajout d'une animation qui respecte la forme
 * (`baseBody: true`), pour combiner plusieurs formes dans un meme montage.
 */
defineProps<{
  state: StateId
  shape: string
  customShapes: CustomShape[]
  color: string
  eyeColor: string
  eyeScale?: number
  expression: string
}>()

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ pick: [shape: string] }>()

const boite = useTemplateRef<HTMLDialogElement>('boite')
useModalDialog(open, boite)

function pick(s: string) {
  emit('pick', s)
  open.value = false
}
</script>

<template>
  <dialog
    ref="boite"
    class="dialogue m-auto w-[min(24rem,calc(100vw-2rem))] rounded-2xl bg-white p-5 text-[var(--ink)] shadow-xl"
    :aria-label="t('panel.chooseShape')"
    @close="open = false"
  >
    <div class="flex flex-col gap-3">
      <div class="flex flex-col gap-1">
        <h2 class="text-sm font-semibold">{{ t('panel.chooseShape') }} — {{ t(`states.${state}`) }}</h2>
        <p class="text-xs text-[var(--muted)]">{{ t('panel.chooseShapeDetail') }}</p>
      </div>

      <div class="grid max-h-80 grid-cols-4 gap-1.5 overflow-y-auto pr-0.5">
        <BotTile
          v-for="s in SHAPES"
          :key="s.id"
          :label="t(`shapes.${s.id}`)"
          :selected="s.id === shape"
          :state="state"
          :shape="s.id"
          :color="color"
          :eye-color="eyeColor"
          :eye-scale="eyeScale"
          :expression="expression"
          :frozen-at="POSES[state]"
          @click="pick(s.id)"
        />
        <BotTile
          v-for="cs in customShapes"
          :key="cs.id"
          :label="cs.name"
          :selected="cs.id === shape"
          :state="state"
          :shape="cs.id"
          :color="color"
          :eye-color="eyeColor"
          :eye-scale="eyeScale"
          :expression="expression"
          :frozen-at="POSES[state]"
          @click="pick(cs.id)"
        />
      </div>

      <div class="flex justify-end pt-1">
        <button
          type="button"
          class="h-8 cursor-pointer rounded-lg px-3 text-xs text-[var(--muted)] transition hover:bg-black/5 hover:text-[var(--ink)]"
          @click="open = false"
        >
          {{ t('dialog.cancel') }}
        </button>
      </div>
    </div>
  </dialog>
</template>
