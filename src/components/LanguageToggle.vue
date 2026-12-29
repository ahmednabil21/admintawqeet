<script setup lang="ts">
import { useI18n } from '@/composables/useI18n'

const { locale, t, setLocale } = useI18n()
</script>

<template>
  <div class="theme-toggle" role="group" :aria-label="t('lang.switch')">
    <button type="button" :class="{ 'is-on': locale === 'en' }" @click="setLocale('en')">
      {{ t('lang.en') }}
    </button>
    <button type="button" :class="{ 'is-on': locale === 'ar' }" @click="setLocale('ar')">
      {{ t('lang.ar') }}
    </button>
  </div>
</template>
