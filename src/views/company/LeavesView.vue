<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { leavesApi } from '@/api/leaves'
import type { LeaveItem } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { formatDate } from '@/utils/dates'
import { messageOf } from '@/utils/errors'

const toast = useToastStore()
const { t } = useI18n()
const { has } = usePermission()
const items = ref<LeaveItem[]>([])
const form = reactive({ type: 'Daily', startDate: '', endDate: '', hoursCount: 1, reason: '' })

async function load() {
  items.value = await leavesApi.list()
}

async function create() {
  try {
    await leavesApi.create({
      type: form.type,
      startDate: form.startDate,
      endDate: form.endDate,
      hoursCount: form.type === 'Hourly' ? form.hoursCount : undefined,
      reason: form.reason,
    })
    toast.ok(t('leave.submitted'))
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function review(id: string, status: string) {
  try {
    await leavesApi.updateStatus(id, status)
    toast.ok(t('leave.updated'))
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
  <PageHeader :title="t('leave.title')" :subtitle="t('leave.subtitle')" :crumb="t('common.dashboard')" />
  <form class="card stack" @submit.prevent="create">
    <h3>{{ t('leave.new') }}</h3>
    <div class="grid-3">
      <label>{{ t('leave.type') }}
        <select v-model="form.type"><option value="Daily">{{ t('leave.daily') }}</option><option value="Hourly">{{ t('leave.hourly') }}</option></select>
      </label>
      <label>{{ t('leave.from') }} <input v-model="form.startDate" type="date" required /></label>
      <label>{{ t('leave.to') }} <input v-model="form.endDate" type="date" required /></label>
      <label v-if="form.type === 'Hourly'">{{ t('leave.hours') }} <input v-model.number="form.hoursCount" type="number" /></label>
      <label>{{ t('leave.reason') }} <input v-model="form.reason" /></label>
    </div>
    <button class="btn btn-primary">{{ t('leave.submit') }}</button>
  </form>
  <div class="card table-wrap">
    <table>
      <thead><tr><th>{{ t('leave.employee') }}</th><th>{{ t('leave.type') }}</th><th>{{ t('leave.period') }}</th><th>{{ t('leave.status') }}</th><th></th></tr></thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td><RouterLink :to="`/employees/${item.employeeId}`">{{ item.employeeName }}</RouterLink></td>
          <td><StatusBadge :value="item.type" /></td>
          <td>{{ formatDate(item.startDate) }} - {{ formatDate(item.endDate) }}</td>
          <td><StatusBadge :value="item.status" /></td>
          <td v-if="item.status === 'Pending' && has(PERM.leavesReview)" class="row">
            <button class="btn btn-sm btn-primary" type="button" @click="review(item.id, 'Approved')">{{ t('leave.approve') }}</button>
            <button class="btn btn-sm btn-danger" type="button" @click="review(item.id, 'Rejected')">{{ t('leave.reject') }}</button>
          </td>
          <td v-else></td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!items.length" :title="t('leave.empty')" />
  </div>
</template>
