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
const phone = ref('')
const otp = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    const user = await auth.verifyOtp(phone.value, otp.value)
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
  <AuthShell :title="t('auth.otpTitle')" :subtitle="t('auth.otpSubtitle')">
    <form class="stack" @submit.prevent="submit">
      <p v-if="error" class="alert">{{ error }}</p>
      <label>{{ t('auth.phone') }} <input v-model="phone" required /></label>
      <label>{{ t('auth.verificationCode') }} <input v-model="otp" required /></label>
      <button class="btn btn-primary" :disabled="loading">{{ loading ? t('auth.verifying') : t('auth.verify') }}</button>
      <RouterLink to="/login">{{ t('auth.backToSignIn') }}</RouterLink>
    </form>
  </AuthShell>
</template>
