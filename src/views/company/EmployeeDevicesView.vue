<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { devicesApi } from '@/api/devices'
import { employeesApi } from '@/api/employees'
import type { Device, DeviceEvent, Employee } from '@/api/types'
import DeviceTable from '@/components/DeviceTable.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { useToastStore } from '@/stores/toast'
import { formatDateTime } from '@/utils/dates'
import { labelOf } from '@/utils/labels'
import { messageOf } from '@/utils/errors'

const route = useRoute()
const toast = useToastStore()
const { t } = useI18n()
const employeeId = String(route.params.id)
const employee = ref<Employee | null>(null)
const devices = ref<Device[]>([])
const events = ref<DeviceEvent[]>([])
const reason = ref('')
const pending = ref<{ device: Device; action: 'revoke' | 'disable' } | null>(null)

async function load() {
  employee.value = await employeesApi.get(employeeId)
  devices.value = await devicesApi.byEmployee(employeeId)
  events.value = await devicesApi.events(employeeId)
}

async function confirmAction() {
  if (!pending.value) return
  try {
    if (pending.value.action === 'revoke') await devicesApi.revoke(pending.value.device.id, reason.value)
    else await devicesApi.disable(pending.value.device.id, reason.value)
    toast.ok(t('dev.statusUpdated'))
    pending.value = null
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
  <PageHeader :title="t('dev.pageTitle', { name: employee?.fullName || t('emp.employee') })" :subtitle="t('dev.pageSubtitle')" :crumb="t('common.employees')" />
  <div class="alert alert-info">
    {{ t('dev.employeeHint') }}
  </div>
  <div class="row">
    <RouterLink class="btn btn-ghost" :to="`/employees/${employeeId}`">{{ t('emp.profile') }}</RouterLink>
  </div>
  <div class="card">
    <DeviceTable
      :items="devices"
      @revoke="pending = { device: $event, action: 'revoke' }; reason = ''"
      @disable="pending = { device: $event, action: 'disable' }; reason = ''"
    />
  </div>
  <div class="card table-wrap">
    <h3>{{ t('dev.eventLogTitle') }}</h3>
    <table>
      <thead><tr><th>{{ t('dev.event') }}</th><th>{{ t('dev.device') }}</th><th>{{ t('dev.reason') }}</th><th>{{ t('dev.date') }}</th></tr></thead>
      <tbody>
        <tr v-for="item in events" :key="item.id">
          <td>{{ labelOf(item.eventType) }}</td>
          <td>{{ item.deviceInstallationId || '—' }}</td>
          <td>{{ item.reason || '—' }}</td>
          <td>{{ formatDateTime(item.createdAt) }}</td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!events.length" :title="t('dev.noEvents')" />
  </div>
  <div v-if="pending" class="modal-backdrop" @click.self="pending = null">
    <div class="modal">
      <h3>{{ pending.action === 'revoke' ? t('dev.revoke') : t('dev.disable') }}</h3>
      <label>{{ t('dev.reason') }} <textarea v-model="reason" /></label>
      <div class="row">
        <button class="btn btn-danger" type="button" @click="confirmAction">{{ t('dev.confirm') }}</button>
        <button class="btn" type="button" @click="pending = null">{{ t('dev.back') }}</button>
      </div>
    </div>
  </div>
</template>
