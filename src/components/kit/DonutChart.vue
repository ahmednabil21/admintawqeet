<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '@/composables/useI18n'

const props = defineProps<{
  slices: Array<{ label: string; value: number; color: string }>
  centerLabel?: string
}>()

const { t } = useI18n()
const total = computed(() => props.slices.reduce((sum, item) => sum + item.value, 0))

const arcs = computed(() => {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  let offset = 0
  return props.slices.map((slice) => {
    const length = total.value ? (slice.value / total.value) * circumference : 0
    const arc = { ...slice, dash: `${length} ${circumference - length}`, offset: -offset }
    offset += length
    return arc
  })
})
</script>

<template>
  <div class="donut-wrap">
    <svg viewBox="0 0 140 140" width="160" height="160" aria-hidden="true">
      <circle cx="70" cy="70" r="54" fill="none" stroke="var(--border)" stroke-width="14" />
      <circle
        v-for="arc in arcs"
        :key="arc.label"
        cx="70"
        cy="70"
        r="54"
        fill="none"
        :stroke="arc.color"
        stroke-width="14"
        :stroke-dasharray="arc.dash"
        :stroke-dashoffset="arc.offset"
        stroke-linecap="butt"
        transform="rotate(-90 70 70)"
      />
      <text x="70" y="66" text-anchor="middle" fill="var(--text-strong)" font-size="22" font-weight="700">{{ total }}</text>
      <text x="70" y="84" text-anchor="middle" fill="var(--muted)" font-size="10">{{ centerLabel || t('common.total') }}</text>
    </svg>
    <div class="donut-legend">
      <div v-for="slice in slices" :key="slice.label">
        <span><i :style="{ background: slice.color }" />{{ slice.label }}</span>
        <strong class="numeral">{{ slice.value }}</strong>
      </div>
    </div>
  </div>
</template>
