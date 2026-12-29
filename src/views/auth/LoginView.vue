<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AuthShell from '@/components/AuthShell.vue'
import { useI18n } from '@/composables/useI18n'
import { useAuthStore } from '@/stores/auth'
import { messageOf } from '@/utils/errors'

const auth = useAuthStore()
const router = useRouter()
const { t } = useI18n()
const phoneOrEmail = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    const user = await auth.login(phoneOrEmail.value, password.value)
    if (user.role === 'Employee') {
      auth.logout()
      error.value = t('auth.employeeBlocked')
      return
    }
    await router.push(auth.homePath())
  } catch (err) {
    error.value = messageOf(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthShell :title="t('auth.signIn')" :subtitle="t('auth.signInSubtitle')">
    <form class="stack" @submit.prevent="submit">
      <p v-if="error" class="alert">{{ error }}</p>
      <label>{{ t('auth.phoneOrEmail') }}
        <input v-model="phoneOrEmail" required autocomplete="username" />
      </label>
      <label>{{ t('auth.password') }}
        <input v-model="password" type="password" required autocomplete="current-password" />
      </label>
      <button class="btn btn-primary" :disabled="loading">{{ loading ? t('auth.signingIn') : t('auth.signIn') }}</button>
      <div class="row">
        <RouterLink to="/register">{{ t('auth.registerCompany') }}</RouterLink>
        <RouterLink to="/otp">{{ t('auth.signInOtp') }}</RouterLink>
      </div>
    </form>
  </AuthShell>
</template>
