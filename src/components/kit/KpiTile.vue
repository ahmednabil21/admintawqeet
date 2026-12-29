<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  hint?: string
  trend?: string
  trendDown?: boolean
}>()
</script>

<template>
  <button type="button" class="kpi-tile">
    <div class="kpi-tile__icon">
      <slot name="icon" />
    </div>
    <div class="kpi-tile__row">
      <div class="kpi-tile__value numeral">{{ value }}</div>
      <span v-if="trend" class="trend" :class="trendDown ? 'trend-down' : 'trend-up'">{{ trend }}</span>
    </div>
    <div class="kpi-tile__label">{{ label }}</div>
    <div v-if="hint" class="muted">{{ hint }}</div>
  </button>
</template>
