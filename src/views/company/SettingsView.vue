<script setup lang="ts">
import LanguageToggle from '@/components/LanguageToggle.vue'
import PageHeader from '@/components/PageHeader.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useI18n } from '@/composables/useI18n'
import { useAuthStore } from '@/stores/auth'
import { labelOf } from '@/utils/labels'

const auth = useAuthStore()
const { t } = useI18n()
</script>

<template>
  <PageHeader :title="t('set.title')" :subtitle="t('set.subtitle')" :crumb="t('common.dashboard')" />
  <div class="grid-2">
    <article class="card stack">
      <h3>{{ t('set.account') }}</h3>
      <div class="kv">
        <p><strong>{{ t('set.name') }}</strong><span>{{ auth.user?.fullName }}</span></p>
        <p><strong>{{ t('set.email') }}</strong><span>{{ auth.user?.email }}</span></p>
        <p><strong>{{ t('set.role') }}</strong><span>{{ labelOf(auth.role) }}</span></p>
      </div>
      <div class="row">
        <RouterLink class="btn btn-primary" to="/profile">{{ t('set.editProfile') }}</RouterLink>
        <RouterLink class="btn btn-ghost" to="/notifications">{{ t('set.notifications') }}</RouterLink>
        <RouterLink v-if="auth.isSuperAdmin" class="btn btn-ghost" to="/super-admin/companies">{{ t('set.companies') }}</RouterLink>
      </div>
    </article>
    <article class="card stack">
      <h3>{{ t('set.appearance') }}</h3>
      <p class="muted">{{ t('set.appearanceHint') }}</p>
      <ThemeToggle />
    </article>
    <article class="card stack">
      <h3>{{ t('set.language') }}</h3>
      <p class="muted">{{ t('set.languageHint') }}</p>
      <LanguageToggle />
    </article>
  </div>
</template>
