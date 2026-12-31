<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { attendanceApi } from '@/api/attendance'
import { devicesApi } from '@/api/devices'
import type { AttendanceRecord, Device } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { formatDate, formatDateTime, localInputToUtcIso, toLocalInput } from '@/utils/dates'
import { labelOf } from '@/utils/labels'
import { messageOf } from '@/utils/errors'

const route = useRoute()
const { has } = usePermission()
const toast = useToastStore()
const { t } = useI18n()
const record = ref<AttendanceRecord | null>(null)
const devices = ref<Device[]>([])
const form = reactive({ checkInAt: '', checkOutAt: '', status: 'Present' })
const id = String(route.params.id)

const checkInDevice = computed(() => devices.value.find((item) => item.id === record.value?.checkInDeviceId))
const checkOutDevice = computed(() => devices.value.find((item) => item.id === record.value?.checkOutDeviceId))

async function load() {
  record.value = await attendanceApi.getById(id)
  form.checkInAt = toLocalInput(record.value.checkInAt)
  form.checkOutAt = toLocalInput(record.value.checkOutAt)
  form.status = record.value.status
  devices.value = await devicesApi.byEmployee(record.value.employeeId)
}

async function save() {
  try {
    record.value = await attendanceApi.update(id, {
      checkInAt: localInputToUtcIso(form.checkInAt),
      checkOutAt: localInputToUtcIso(form.checkOutAt),
      status: form.status,
    })
    toast.ok(t('att.updated'))
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function remove() {
  if (!confirm(t('att.deleteRecordConfirm'))) return
  try {
    await attendanceApi.remove(id)
    toast.ok(t('att.recordDeleted'))
  } catch (err) {
    toast.error(messageOf(err))
  }
}

onMounted(async () => {
  try { await load() } catch (err) { toast.error(messageOf(err)) }
})
</script>

<template>
  <PageHeader :title="record?.employeeName || t('att.record')" :subtitle="formatDate(record?.date)" :crumb="t('common.attendance')" />
  <div v-if="record" class="grid-2">
    <div class="card stack">
      <StatusBadge :value="record.status" />
      <div class="kv">
        <p><strong>{{ t('att.branch') }}</strong><span>{{ record.branchName || '—' }}</span></p>
        <p><strong>{{ t('att.checkIn') }}</strong><span>{{ formatDateTime(record.checkInAt) }}</span></p>
        <p><strong>{{ t('att.checkOut') }}</strong><span>{{ formatDateTime(record.checkOutAt) }}</span></p>
        <p><strong>{{ t('att.worked') }}</strong><span>{{ record.workedMinutes ?? '—' }} {{ t('att.min') }}</span></p>
        <p><strong>{{ t('att.surpriseCheck') }}</strong><span>{{ record.isSurprise ? t('att.yes') : t('att.no') }}</span></p>
        <p><strong>{{ t('att.checkInLocation') }}</strong><span>{{ record.checkInLat ?? '—' }}, {{ record.checkInLng ?? '—' }}</span></p>
        <p><strong>{{ t('att.checkOutLocation') }}</strong><span>{{ record.checkOutLat ?? '—' }}, {{ record.checkOutLng ?? '—' }}</span></p>
        <p><strong>{{ t('att.checkInGps') }}</strong><span>{{ record.checkInGpsAccuracy ?? '—' }}</span></p>
        <p><strong>{{ t('att.checkOutGps') }}</strong><span>{{ record.checkOutGpsAccuracy ?? '—' }}</span></p>
      </div>
    </div>
    <div class="card stack">
      <h3>{{ t('att.checkInDevice') }}</h3>
      <p v-if="checkInDevice">{{ labelOf(checkInDevice.authMethod) }} — {{ checkInDevice.deviceModel || checkInDevice.platform }}</p>
      <p v-else>{{ record.checkInDeviceId || '—' }}</p>
      <p v-if="checkInDevice?.credentialId" class="muted">{{ checkInDevice.credentialId }}</p>
      <h3>{{ t('att.checkOutDevice') }}</h3>
      <p v-if="checkOutDevice">{{ labelOf(checkOutDevice.authMethod) }} — {{ checkOutDevice.deviceModel || checkOutDevice.platform }}</p>
      <p v-else>{{ record.checkOutDeviceId || '—' }}</p>
      <RouterLink class="btn btn-ghost" :to="`/employees/${record.employeeId}`">{{ t('emp.profile') }}</RouterLink>
      <RouterLink v-if="has(PERM.devicesManage)" class="btn btn-ghost" :to="`/employees/${record.employeeId}/devices`">{{ t('att.manageDevices') }}</RouterLink>
    </div>
  </div>
  <form v-if="record && has(PERM.attendanceUpdate)" class="card stack" @submit.prevent="save">
    <h3>{{ t('att.editRecord') }}</h3>
    <div class="grid-3">
      <label>{{ t('att.checkInTime') }} <input v-model="form.checkInAt" type="datetime-local" /></label>
      <label>{{ t('att.checkOutTime') }} <input v-model="form.checkOutAt" type="datetime-local" /></label>
      <label>{{ t('att.status') }}
        <select v-model="form.status">
          <option value="Present">{{ t('att.present') }}</option>
          <option value="Late">{{ t('att.late') }}</option>
          <option value="Absent">{{ t('att.absent') }}</option>
          <option value="OnLeave">{{ t('att.onLeave') }}</option>
        </select>
      </label>
    </div>
    <div class="row">
      <button class="btn btn-primary">{{ t('att.saveChanges') }}</button>
      <button v-if="has(PERM.attendanceDelete)" class="btn btn-danger" type="button" @click="remove">{{ t('att.deleteRecord') }}</button>
    </div>
  </form>
</template>
