<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { attendanceApi } from '@/api/attendance'
import { employeesApi } from '@/api/employees'
import type { AttendanceRecord, Employee } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { formatDate, formatTime, todayIso } from '@/utils/dates'
import { messageOf } from '@/utils/errors'

const { has } = usePermission()
const toast = useToastStore()
const { t } = useI18n()
const items = ref<AttendanceRecord[]>([])
const employees = ref<Employee[]>([])
const filters = reactive({ employeeId: '', from: todayIso(), to: todayIso() })
const surprise = reactive({ employeeId: '', latitude: 33.3152, longitude: 44.3661 })

async function load() {
  items.value = await attendanceApi.history({
    employeeId: filters.employeeId || undefined,
    from: filters.from || undefined,
    to: filters.to || undefined,
  })
}

async function remove(id: string) {
  if (!confirm(t('att.deleteConfirm'))) return
  try {
    await attendanceApi.remove(id)
    toast.ok(t('att.recordDeleted'))
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function sendSurprise() {
  try {
    await attendanceApi.surpriseCheck(surprise)
    toast.ok(t('att.surpriseSent'))
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

onMounted(async () => {
  try {
    employees.value = await employeesApi.list()
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
})
</script>

<template>
  <PageHeader :title="t('att.title')" :subtitle="t('att.records')" :crumb="t('common.dashboard')" />
  <div class="card filter-row">
    <select v-model="filters.employeeId">
      <option value="">{{ t('att.allEmployees') }}</option>
      <option v-for="item in employees" :key="item.id" :value="item.id">{{ item.fullName }}</option>
    </select>
    <input v-model="filters.from" type="date" />
    <input v-model="filters.to" type="date" />
    <button class="btn btn-primary" type="button" @click="load">{{ t('att.filter') }}</button>
  </div>
  <form v-if="has(PERM.attendanceSurprise)" class="card stack" @submit.prevent="sendSurprise">
    <h3>{{ t('att.surprise') }}</h3>
    <div class="grid-3">
      <label>{{ t('att.employee') }}
        <select v-model="surprise.employeeId" required>
          <option value="">{{ t('att.selectEmployee') }}</option>
          <option v-for="item in employees" :key="item.id" :value="item.id">{{ item.fullName }}</option>
        </select>
      </label>
      <label>{{ t('att.latitude') }} <input v-model.number="surprise.latitude" type="number" step="any" required /></label>
      <label>{{ t('att.longitude') }} <input v-model.number="surprise.longitude" type="number" step="any" required /></label>
    </div>
    <button class="btn btn-primary">{{ t('att.send') }}</button>
  </form>
  <div class="card table-wrap">
    <table>
      <thead>
        <tr>
          <th>{{ t('att.employee') }}</th>
          <th>{{ t('att.date') }}</th>
          <th>{{ t('att.branch') }}</th>
          <th>{{ t('att.checkIn') }}</th>
          <th>{{ t('att.checkOut') }}</th>
          <th>{{ t('att.status') }}</th>
          <th>{{ t('att.gps') }}</th>
          <th>{{ t('att.device') }}</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td>
            <RouterLink :to="`/employees/${item.employeeId}`">{{ item.employeeName }}</RouterLink>
          </td>
          <td>{{ formatDate(item.date) }}</td>
          <td>{{ item.branchName || '—' }}</td>
          <td>{{ formatTime(item.checkInAt) }}</td>
          <td>{{ formatTime(item.checkOutAt) }}</td>
          <td><StatusBadge :value="item.status" /></td>
          <td>{{ item.checkInGpsAccuracy ?? '—' }}</td>
          <td>{{ item.checkInDeviceId || '—' }}</td>
          <td class="row">
            <RouterLink class="btn btn-sm btn-ghost" :to="`/attendance/${item.id}`">{{ t('att.details') }}</RouterLink>
            <button v-if="has(PERM.attendanceDelete)" class="btn btn-sm btn-danger" type="button" @click="remove(item.id)">{{ t('att.delete') }}</button>
          </td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!items.length" :title="t('att.noRecords')" :hint="t('att.noRecordsHint')" />
  </div>
</template>
