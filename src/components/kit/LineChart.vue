<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  labels: string[]
  series: Array<{ name: string; color: string; values: number[] }>
}>()

const width = 420
const height = 180
const pad = 24

const max = computed(() => Math.max(1, ...props.series.flatMap((item) => item.values)))

function point(index: number, value: number, count: number) {
  const x = pad + (count <= 1 ? 0 : (index / (count - 1)) * (width - pad * 2))
  const y = height - pad - (value / max.value) * (height - pad * 2)
  return `${x},${y}`
}

function pathOf(values: number[]) {
  return values.map((value, index) => `${index === 0 ? 'M' : 'L'} ${point(index, value, values.length)}`).join(' ')
}
</script>

<template>
  <div class="line-wrap">
    <svg :viewBox="`0 0 ${width} ${height}`" width="100%" height="180" aria-hidden="true">
      <path
        v-for="item in series"
        :key="item.name"
        :d="pathOf(item.values)"
        fill="none"
        :stroke="item.color"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <text
        v-for="(label, index) in labels"
        :key="label"
        :x="pad + (labels.length <= 1 ? 0 : (index / (labels.length - 1)) * (width - pad * 2))"
        :y="height - 6"
        text-anchor="middle"
        fill="var(--muted)"
        font-size="10"
      >{{ label }}</text>
    </svg>
    <div class="row">
      <span v-for="item in series" :key="item.name" class="muted">
        <i :style="{ background: item.color, width: '8px', height: '8px', borderRadius: '99px', display: 'inline-block', marginInlineEnd: '6px' }" />
        {{ item.name }}
      </span>
    </div>
  </div>
</template>
