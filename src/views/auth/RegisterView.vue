<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { authApi } from '@/api/auth'
import AuthShell from '@/components/AuthShell.vue'
import { useI18n } from '@/composables/useI18n'
import { messageOf } from '@/utils/errors'

const router = useRouter()
const { t } = useI18n()
const error = ref('')
const loading = ref(false)
const form = reactive({
  companyName: '',
  ownerName: '',
  ownerPhone: '',
  ownerEmail: '',
  password: '',
})

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await authApi.registerCompany(form)
    await router.push('/pending')
  } catch (err) {
    error.value = messageOf(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthShell :title="t('auth.registerTitle')" :subtitle="t('auth.registerSubtitle')">
    <form class="stack" @submit.prevent="submit">
      <p v-if="error" class="alert">{{ error }}</p>
      <label>{{ t('auth.companyName') }} <input v-model="form.companyName" required /></label>
      <label>{{ t('auth.ownerName') }} <input v-model="form.ownerName" required /></label>
      <label>{{ t('auth.ownerPhone') }} <input v-model="form.ownerPhone" required /></label>
      <label>{{ t('auth.ownerEmail') }} <input v-model="form.ownerEmail" type="email" required /></label>
      <label>{{ t('auth.password') }} <input v-model="form.password" type="password" minlength="6" required /></label>
      <button class="btn btn-primary" :disabled="loading">{{ loading ? t('auth.sending') : t('auth.submitRequest') }}</button>
      <RouterLink to="/login">{{ t('auth.backToSignIn') }}</RouterLink>
    </form>
  </AuthShell>
</template>
