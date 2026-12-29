<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { superAdminApi } from '@/api/superAdmin'
import type { CompanySubscription } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { useToastStore } from '@/stores/toast'
import { formatDateTime, todayIso } from '@/utils/dates'
import { messageOf } from '@/utils/errors'

const route = useRoute()
const toast = useToastStore()
const { t } = useI18n()
const company = ref<CompanySubscription | null>(null)
const error = ref('')
const rejectionReason = ref('')
const approve = reactive({
  startDate: todayIso(),
  endDate: todayIso(),
  planName: 'Annual',
  price: 0,
  notes: '',
})

const id = computed(() => String(route.params.id))

async function load() {
  error.value = ''
  try {
    const list = await superAdminApi.companies()
    company.value = list.find((item) => item.id === id.value) ?? null
    if (!company.value) error.value = t('co.notFound')
  } catch (err) {
    error.value = messageOf(err)
  }
}

async function run(action: () => Promise<unknown>, success: string) {
  try {
    await action()
    toast.ok(success)
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

onMounted(load)
</script>

<template>
  <PageHeader :title="company?.name || t('co.detailTitle')" :subtitle="t('co.detailSubtitle')" :crumb="t('common.companies')" />
  <p v-if="error" class="alert">{{ error }}</p>
  <div v-if="company" class="grid-2">
    <div class="card stack">
      <div class="row"><StatusBadge :value="company.approvalStatus" /><StatusBadge :value="company.subscriptionStatus" /></div>
      <div class="kv">
        <p><strong>{{ t('co.owner') }}</strong><span>{{ company.ownerName }}</span></p>
        <p><strong>{{ t('co.phone') }}</strong><span>{{ company.ownerPhone }}</span></p>
        <p><strong>{{ t('co.email') }}</strong><span>{{ company.ownerEmail }}</span></p>
        <p><strong>{{ t('co.requested') }}</strong><span>{{ formatDateTime(company.createdAt) }}</span></p>
        <p><strong>{{ t('co.subscription') }}</strong><span>{{ company.subscriptionStartDate || '—' }} → {{ company.subscriptionEndDate || '—' }}</span></p>
      </div>
      <p v-if="company.rejectionReason" class="alert">{{ t('co.reasonShown', { reason: company.rejectionReason }) }}</p>
    </div>
    <div class="card stack">
      <h3>{{ t('co.approve') }}</h3>
      <div class="grid-2">
        <label>{{ t('co.start') }} <input v-model="approve.startDate" type="date" /></label>
        <label>{{ t('co.end') }} <input v-model="approve.endDate" type="date" /></label>
      </div>
      <label>{{ t('co.plan') }} <input v-model="approve.planName" /></label>
      <label>{{ t('co.price') }} <input v-model.number="approve.price" type="number" min="0" /></label>
      <label>{{ t('co.notes') }} <textarea v-model="approve.notes" /></label>
      <button class="btn btn-primary" type="button" @click="run(() => superAdminApi.approve(id, approve), t('co.approved'))">{{ t('co.approve') }}</button>
      <h3>{{ t('co.renew') }}</h3>
      <button class="btn" type="button" @click="run(() => superAdminApi.renew({ companyId: id, ...approve }), t('co.renewed'))">{{ t('co.renewAction') }}</button>
      <h3>{{ t('co.reject') }}</h3>
      <label>{{ t('co.rejectionReason') }} <textarea v-model="rejectionReason" /></label>
      <button class="btn btn-danger" type="button" @click="run(() => superAdminApi.reject(id, rejectionReason), t('co.rejected'))">{{ t('co.reject') }}</button>
      <button class="btn btn-ghost" type="button" @click="run(() => superAdminApi.suspend(id), t('co.suspended'))">{{ t('co.suspend') }}</button>
    </div>
  </div>
</template>
