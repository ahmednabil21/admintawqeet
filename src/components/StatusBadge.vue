<script setup lang="ts">
import { badgeClass, labelOf } from '@/utils/labels'

defineProps<{ value?: string | null }>()
</script>

<template>
  <span :class="badgeClass(value)">{{ labelOf(value) }}</span>
</template>
