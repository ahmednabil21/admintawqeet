<script setup lang="ts">
import AuthShell from '@/components/AuthShell.vue'
import { useI18n } from '@/composables/useI18n'

const { t } = useI18n()
</script>

<template>
  <AuthShell :title="t('auth.pendingTitle')" :subtitle="t('auth.pendingSubtitle')">
    <RouterLink class="btn btn-primary" to="/login">{{ t('auth.backToSignIn') }}</RouterLink>
  </AuthShell>
</template>
