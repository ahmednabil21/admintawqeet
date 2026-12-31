<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { advancesApi } from '@/api/advances'
import type { AdvanceBalance, AdvanceRequest } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { formatDateTime } from '@/utils/dates'
import { messageOf } from '@/utils/errors'

const { has } = usePermission()
const toast = useToastStore()
const { t } = useI18n()
const auth = useAuthStore()
const tab = ref<'mine' | 'team'>('mine')
const mine = ref<AdvanceRequest[]>([])
const team = ref<AdvanceRequest[]>([])
const balance = ref<AdvanceBalance | null>(null)
const form = reactive({ title: '', purpose: '', amount: 0, notes: '' })
const canReview = computed(() => has(PERM.advancesReview))
const currentEmployeeId = computed(() => auth.user?.employeeId || '')
const items = computed(() => (tab.value === 'team' ? team.value : mine.value))

async function load() {
  const [own, bal] = await Promise.all([advancesApi.mine(), advancesApi.balance()])
  mine.value = own
  balance.value = bal
  if (canReview.value) {
    team.value = await advancesApi.list({ teamOnly: true })
  }
}

async function create() {
  try {
    await advancesApi.create({
      title: form.title,
      purpose: form.purpose,
      amount: Number(form.amount),
      notes: form.notes || undefined,
    })
    toast.ok(t('advance.submitted'))
    form.title = ''
    form.purpose = ''
    form.amount = 0
    form.notes = ''
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function review(id: string, status: string) {
  try {
    await advancesApi.review(id, status)
    toast.ok(t('advance.reviewed'))
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

onMounted(async () => {
  try { await load() } catch (err) { toast.error(messageOf(err)) }
})
</script>

<template>
  <PageHeader :title="t('advance.title')" :subtitle="t('advance.subtitle')" :crumb="t('common.dashboard')" />

  <div class="grid-3">
    <div class="card stack">
      <p class="muted">{{ t('advance.remaining') }}</p>
      <h3>{{ balance?.remainingBalance ?? 0 }}</h3>
    </div>
    <div class="card stack">
      <p class="muted">{{ t('advance.approvedTotal') }}</p>
      <h3>{{ balance?.approvedTotal ?? 0 }}</h3>
    </div>
    <div class="card stack">
      <p class="muted">{{ t('advance.wallet') }}</p>
      <h3>{{ balance?.personalWalletBalance ?? 0 }}</h3>
    </div>
  </div>

  <form class="card stack" @submit.prevent="create">
    <h3>{{ t('advance.lendMe') }}</h3>
    <div class="grid-2">
      <label>{{ t('advance.titleField') }} <input v-model="form.title" required /></label>
      <label>{{ t('advance.amount') }} <input v-model.number="form.amount" type="number" min="1" step="0.01" required /></label>
    </div>
    <label>{{ t('advance.purpose') }} <input v-model="form.purpose" required /></label>
    <label>{{ t('advance.notes') }} <textarea v-model="form.notes" rows="3" /></label>
    <button class="btn btn-primary">{{ t('advance.submit') }}</button>
  </form>

  <div class="row" style="margin: 16px 0">
    <button class="btn" :class="tab === 'mine' ? 'btn-primary' : ''" type="button" @click="tab = 'mine'">{{ t('advance.myRequests') }}</button>
    <button v-if="canReview" class="btn" :class="tab === 'team' ? 'btn-primary' : ''" type="button" @click="tab = 'team'">{{ t('advance.employeeAdvances') }}</button>
  </div>

  <div class="card table-wrap">
    <table>
      <thead>
        <tr>
          <th>{{ t('advance.employee') }}</th>
          <th>{{ t('advance.titleField') }}</th>
          <th>{{ t('advance.purpose') }}</th>
          <th>{{ t('advance.amount') }}</th>
          <th>{{ t('advance.remaining') }}</th>
          <th>{{ t('advance.status') }}</th>
          <th>{{ t('advance.createdAt') }}</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td>{{ item.employeeName }}</td>
          <td>{{ item.title }}</td>
          <td>{{ item.purpose }}</td>
          <td>{{ item.amount }}</td>
          <td>{{ item.remainingAmount }}</td>
          <td><StatusBadge :value="item.status" /></td>
          <td>{{ formatDateTime(item.createdAt) }}</td>
          <td v-if="item.status === 'Pending' && canReview && item.employeeId !== currentEmployeeId" class="row">
            <button class="btn btn-sm btn-primary" type="button" @click="review(item.id, 'Approved')">{{ t('advance.approve') }}</button>
            <button class="btn btn-sm btn-danger" type="button" @click="review(item.id, 'Rejected')">{{ t('advance.reject') }}</button>
          </td>
          <td v-else></td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!items.length" :title="t('advance.empty')" :hint="t('advance.emptyHint')" />
  </div>
</template>
