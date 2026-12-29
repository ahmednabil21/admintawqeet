<script setup lang="ts">
import LanguageToggle from '@/components/LanguageToggle.vue'
import { useI18n } from '@/composables/useI18n'

defineProps<{ title: string; subtitle?: string }>()
const { t } = useI18n()
</script>

<template>
  <div class="login-page">
    <div class="login-shell">
      <div class="login-aside">
        <div class="aside-mark" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M12 2.5 13.8 8H20l-5 3.6 1.9 5.9L12 14.8 7.1 17.5 9 11.6 4 8h6.2L12 2.5Z" fill="currentColor" />
          </svg>
        </div>
        <h1>{{ t('brand.name') }}</h1>
        <p>{{ t('auth.asideLead') }}</p>
        <ul class="aside-points">
          <li>{{ t('auth.pointAttendance') }}</li>
          <li>{{ t('auth.pointDevices') }}</li>
          <li>{{ t('auth.pointPayroll') }}</li>
        </ul>
      </div>
      <div class="login-panel">
        <div class="login-lang"><LanguageToggle /></div>
        <div class="panel-eyebrow">{{ title }}</div>
        <div class="login-brand">{{ t('auth.welcome') }}</div>
        <p v-if="subtitle" class="login-desc">{{ subtitle }}</p>
        <slot />
      </div>
    </div>
  </div>
</template>
