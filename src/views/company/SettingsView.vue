<script setup lang="ts">
import { onMounted, ref } from 'vue'
import LanguageToggle from '@/components/LanguageToggle.vue'
import PageHeader from '@/components/PageHeader.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useI18n } from '@/composables/useI18n'
import { currentWebPushState, requestAndSubscribeWebPush, unsubscribeWebPush, type WebPushState } from '@/realtime/webPush'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { labelOf } from '@/utils/labels'
import { unlockNotificationSound } from '@/utils/notificationSound'

const auth = useAuthStore()
const toast = useToastStore()
const { t } = useI18n()
const push = ref<WebPushState>(currentWebPushState())

async function enablePush() {
  unlockNotificationSound()
  push.value = await requestAndSubscribeWebPush()
  if (push.value.permission === 'granted') toast.ok(t('push.enabled'))
}

async function disablePush() {
  await unsubscribeWebPush()
  push.value = currentWebPushState()
  toast.ok(t('push.disabled'))
}

onMounted(() => {
  push.value = currentWebPushState()
})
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
    <article class="card stack">
      <h3>{{ t('set.push') }}</h3>
      <p class="muted">{{ t('set.pushHint') }}</p>
      <p v-if="push.safariHomeScreenRequired" class="muted">{{ t('push.safariHint') }}</p>
      <p v-else-if="!push.supported || push.permission === 'denied'" class="muted">{{ t('push.unavailable') }}</p>
      <p v-else-if="push.permission === 'granted'" class="muted">{{ t('push.enabled') }}</p>
      <div class="row">
        <button
          v-if="push.supported && push.permission !== 'granted' && push.permission !== 'denied' && !push.safariHomeScreenRequired"
          class="btn btn-primary"
          type="button"
          @click="enablePush"
        >{{ t('push.enable') }}</button>
        <button v-if="push.permission === 'granted'" class="btn btn-ghost" type="button" @click="disablePush">{{ t('push.disable') }}</button>
      </div>
    </article>
  </div>
</template>
