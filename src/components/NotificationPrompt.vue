<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { currentWebPushState, requestAndSubscribeWebPush, type WebPushState } from '@/realtime/webPush'
import { unlockNotificationSound } from '@/utils/notificationSound'

const DISMISS_KEY = 'web-push-prompt-dismissed'

const { t } = useI18n()
const state = ref<WebPushState>(currentWebPushState())
const dismissed = ref(sessionStorage.getItem(DISMISS_KEY) === '1')
const busy = ref(false)

const visible = computed(() => {
  if (dismissed.value) return false
  if (state.value.safariHomeScreenRequired) return true
  if (state.value.permission === 'granted') return false
  if (state.value.permission === 'denied') return true
  return state.value.permission === 'default' || !state.value.supported
})

async function enable() {
  busy.value = true
  unlockNotificationSound()
  try {
    state.value = await requestAndSubscribeWebPush()
    if (state.value.permission === 'granted') dismissed.value = true
  } finally {
    busy.value = false
  }
}

function close() {
  dismissed.value = true
  sessionStorage.setItem(DISMISS_KEY, '1')
}

onMounted(async () => {
  state.value = currentWebPushState()
  if (state.value.permission === 'granted') {
    try {
      await requestAndSubscribeWebPush()
    } catch {
      /* subscription can retry later */
    }
  }
})
</script>

<template>
  <div v-if="visible" class="push-banner card">
    <div class="grow">
      <strong>{{ t('push.title') }}</strong>
      <p class="muted">{{ t('push.body') }}</p>
      <p v-if="state.safariHomeScreenRequired" class="muted">{{ t('push.safariHint') }}</p>
      <p v-else-if="state.permission === 'denied' || !state.supported" class="muted">{{ t('push.unavailable') }}</p>
    </div>
    <div class="row">
      <button
        v-if="state.supported && state.permission !== 'denied' && !state.safariHomeScreenRequired"
        class="btn btn-primary"
        type="button"
        :disabled="busy"
        @click="enable"
      >
        {{ t('push.enable') }}
      </button>
      <button class="btn btn-ghost" type="button" @click="close">{{ t('push.later') }}</button>
    </div>
  </div>
</template>
