<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { MoreHorizontal } from '@lucide/vue'
import { onClickOutside } from '@vueuse/core'

const props = defineProps<{ label: string }>()

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const buttonRef = ref<HTMLButtonElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const panelStyle = ref<Record<string, string>>({})

onClickOutside(rootRef, () => {
  open.value = false
}, { ignore: [panelRef] })

function place() {
  const button = buttonRef.value
  if (!button) return
  const rect = button.getBoundingClientRect()
  const rtl = document.documentElement.dir === 'rtl'
  const estimatedHeight = panelRef.value?.offsetHeight || 220
  const openUp = rect.bottom + estimatedHeight + 12 > window.innerHeight
  panelStyle.value = {
    position: 'fixed',
    top: openUp ? `${rect.top - 6}px` : `${rect.bottom + 6}px`,
    left: rtl ? `${rect.left}px` : 'auto',
    right: rtl ? 'auto' : `${window.innerWidth - rect.right}px`,
    transform: openUp ? 'translateY(-100%)' : 'none',
    zIndex: '40',
  }
}

async function toggle() {
  open.value = !open.value
  if (!open.value) return
  await nextTick()
  place()
}

function close() {
  open.value = false
}

function onViewportChange() {
  if (open.value) place()
}

watch(open, (value) => {
  if (value) {
    window.addEventListener('resize', onViewportChange)
    window.addEventListener('scroll', onViewportChange, true)
    return
  }
  window.removeEventListener('resize', onViewportChange)
  window.removeEventListener('scroll', onViewportChange, true)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onViewportChange)
  window.removeEventListener('scroll', onViewportChange, true)
})
</script>

<template>
  <div ref="rootRef" class="actions-menu">
    <button
      ref="buttonRef"
      class="btn icon-btn actions-menu__trigger"
      type="button"
      :aria-label="props.label"
      :aria-expanded="open"
      aria-haspopup="menu"
      @click="toggle"
    >
      <MoreHorizontal :size="16" />
    </button>
    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        class="actions-menu__panel"
        role="menu"
        :style="panelStyle"
        @click="close"
      >
        <slot />
      </div>
    </Teleport>
  </div>
</template>
