<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { devicesApi } from '@/api/devices'
import { employeesApi } from '@/api/employees'
import type { Device, DeviceEvent, Employee } from '@/api/types'
import DeviceTable from '@/components/DeviceTable.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { useToastStore } from '@/stores/toast'
import { formatDateTime } from '@/utils/dates'
import { labelOf } from '@/utils/labels'
import { messageOf } from '@/utils/errors'

const toast = useToastStore()
const { t } = useI18n()
const employees = ref<Employee[]>([])
const selectedId = ref('')
const devices = ref<Device[]>([])
const events = ref<DeviceEvent[]>([])
const overview = ref<Array<Employee & { active?: Device | null }>>([])
const reason = ref('')
const pending = ref<{ device: Device; action: 'revoke' | 'disable' } | null>(null)

const selectedEmployee = computed(() => employees.value.find((item) => item.id === selectedId.value))

async function loadOverview() {
  overview.value = await Promise.all(
    employees.value.map(async (employee) => {
      try {
        const list = await devicesApi.byEmployee(employee.id)
        return { ...employee, active: list.find((item) => item.isActive) ?? null }
      } catch {
        return { ...employee, active: null }
      }
    }),
  )
}

async function loadSelected() {
  devices.value = selectedId.value ? await devicesApi.byEmployee(selectedId.value) : []
  events.value = await devicesApi.events(selectedId.value || undefined)
}

async function load() {
  employees.value = await employeesApi.list()
  await Promise.all([loadOverview(), loadSelected()])
}

function ask(device: Device, action: 'revoke' | 'disable') {
  pending.value = { device, action }
  reason.value = ''
}

async function confirmAction() {
  if (!pending.value) return
  try {
    if (pending.value.action === 'revoke') await devicesApi.revoke(pending.value.device.id, reason.value)
    else await devicesApi.disable(pending.value.device.id, reason.value)
    toast.ok(pending.value.action === 'revoke' ? t('dev.revoked') : t('dev.disabled'))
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
  <PageHeader
    :title="t('dev.title')"
    :subtitle="t('dev.subtitle')"
    :crumb="t('common.attendance')"
  />
  <div class="alert alert-info">
    {{ t('dev.hint') }}
  </div>
  <div class="card table-wrap">
    <table>
      <thead>
        <tr><th>{{ t('dev.employee') }}</th><th>{{ t('dev.activeDevice') }}</th><th>{{ t('dev.type') }}</th><th>{{ t('dev.lastUsed') }}</th><th></th></tr>
      </thead>
      <tbody>
        <tr v-for="item in overview" :key="item.id">
          <td><RouterLink :to="`/employees/${item.id}`">{{ item.fullName }}</RouterLink></td>
          <td>{{ item.active ? (item.active.deviceModel || item.active.platform) : t('dev.noActive') }}</td>
          <td><StatusBadge v-if="item.active" :value="item.active.authMethod" /><span v-else>—</span></td>
          <td>{{ formatDateTime(item.active?.lastUsedDate) }}</td>
          <td class="row">
            <button class="btn btn-sm" type="button" @click="selectedId = item.id; loadSelected()">{{ t('dev.viewDevices') }}</button>
            <RouterLink class="btn btn-sm btn-ghost" :to="`/employees/${item.id}`">{{ t('emp.profile') }}</RouterLink>
            <RouterLink class="btn btn-sm btn-ghost" :to="`/employees/${item.id}/devices`">{{ t('dev.details') }}</RouterLink>
          </td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!overview.length" :title="t('dash.noEmployees')" />
  </div>
  <div class="card stack">
    <div class="toolbar">
      <select v-model="selectedId" @change="loadSelected">
        <option value="">{{ t('dev.allEvents') }}</option>
        <option v-for="item in employees" :key="item.id" :value="item.id">{{ item.fullName }}</option>
      </select>
    </div>
    <h3 v-if="selectedEmployee">{{ t('dev.devicesFor', { name: selectedEmployee.fullName }) }}</h3>
    <DeviceTable v-if="selectedId" :items="devices" @revoke="ask($event, 'revoke')" @disable="ask($event, 'disable')" />
    <h3>{{ t('dev.eventLog') }}</h3>
    <div class="table-wrap">
      <table>
        <thead><tr><th>{{ t('dev.event') }}</th><th>{{ t('dev.platform') }}</th><th>{{ t('dev.reason') }}</th><th>{{ t('dev.date') }}</th></tr></thead>
        <tbody>
          <tr v-for="item in events" :key="item.id">
            <td>{{ labelOf(item.eventType) }}</td>
            <td>{{ labelOf(item.platform) }}</td>
            <td>{{ item.reason || '—' }}</td>
            <td>{{ formatDateTime(item.createdAt) }}</td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!events.length" :title="t('dev.noEvents')" />
    </div>
  </div>
  <div v-if="pending" class="modal-backdrop" @click.self="pending = null">
    <div class="modal">
      <h3>{{ pending.action === 'revoke' ? t('dev.revoke') : t('dev.disableLost') }}</h3>
      <p>{{ pending.device.authMethod === 'WebAuthn' ? t('dev.passkey') : t('dev.native') }} — {{ pending.device.deviceModel || pending.device.platform }}</p>
      <label>{{ t('dev.reason') }} <textarea v-model="reason" /></label>
      <div class="row">
        <button class="btn btn-danger" type="button" @click="confirmAction">{{ t('dev.confirm') }}</button>
        <button class="btn btn-ghost" type="button" @click="pending = null">{{ t('dev.cancel') }}</button>
      </div>
    </div>
  </div>
</template>
