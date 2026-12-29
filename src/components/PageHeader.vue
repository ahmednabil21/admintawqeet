<script setup lang="ts">
import { useI18n } from '@/composables/useI18n'

defineProps<{ title: string; subtitle?: string; kicker?: string; index?: string; crumb?: string }>()
const { t } = useI18n()
</script>

<template>
  <header class="page-header">
    <div class="page-header__text">
      <p v-if="crumb || subtitle || kicker" class="breadcrumb">
        <span>{{ crumb || t('common.dashboard') }}</span>
        <span>/</span>
        <span>{{ subtitle || kicker || title }}</span>
      </p>
      <h2 class="page-header__title">{{ title }}</h2>
      <p v-if="subtitle && crumb" class="page-header__subtitle">{{ subtitle }}</p>
    </div>
    <div class="page-header__actions">
      <slot />
    </div>
  </header>
</template>
