<script setup lang="ts">
import { Moon, Sun } from '@lucide/vue'
import { applyUiTheme, useUiTheme } from '@/composables/useUiTheme'
import { useI18n } from '@/composables/useI18n'

const { theme } = useUiTheme()
const { t } = useI18n()
</script>

<template>
  <div class="theme-toggle" role="group" :aria-label="t('theme.label')">
    <button type="button" :class="{ 'is-on': theme === 'light' }" @click="applyUiTheme('light')">
      <Sun :size="14" />
      {{ t('theme.light') }}
    </button>
    <button type="button" :class="{ 'is-on': theme === 'dark' }" @click="applyUiTheme('dark')">
      <Moon :size="14" />
      {{ t('theme.dark') }}
    </button>
  </div>
</template>
