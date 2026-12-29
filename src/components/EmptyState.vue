<script setup lang="ts">
import { useI18n } from '@/composables/useI18n'

defineProps<{ title?: string; hint?: string }>()
const { t } = useI18n()
</script>

<template>
  <div class="empty">
    <strong>{{ title || t('common.noData') }}</strong>
    <p v-if="hint" class="muted">{{ hint }}</p>
    <slot />
  </div>
</template>
