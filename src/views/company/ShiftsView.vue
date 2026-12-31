<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { branchesApi } from '@/api/branches'
import { shiftsApi } from '@/api/shifts'
import type { Branch, Shift } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { toApiTime, toTimeInput } from '@/utils/dates'
import { messageOf } from '@/utils/errors'
import {
  WEEKDAYS,
  shiftDays,
  shiftHasDaySchedule,
  shiftSchedules,
  shiftTimeRange,
  shiftUsesSameTime,
  timeIsAfter,
} from '@/utils/shifts'

const { has, hasAny } = usePermission()
const toast = useToastStore()
const canManageShifts = () => hasAny([PERM.shiftsManage, PERM.workingHoursManage])
const { t } = useI18n()
const branches = ref<Branch[]>([])
const items = ref<Shift[]>([])
const branchId = ref('')
const editingId = ref<string | null>(null)
const showModal = ref(false)
const formError = ref('')

function emptyDayTimes() {
  return Object.fromEntries(WEEKDAYS.map((day) => [day, { startTime: '09:00', endTime: '17:00' }])) as Record<number, { startTime: string; endTime: string }>
}

const form = reactive({
  branchId: '',
  name: '',
  startTime: '09:00',
  endTime: '17:00',
  graceMinutes: 15,
  overtimeRate: 1.5,
  daysMode: 'all' as 'all' | 'specific',
  days: [...WEEKDAYS] as number[],
  applySameTimeToAllDays: true,
  dayTimes: emptyDayTimes(),
})

const selectedDays = computed(() => (form.daysMode === 'all' ? [...WEEKDAYS] : [...form.days].sort((a, b) => a - b)))

function weekdayLabel(day: number) {
  return t(`shift.day${day}` as 'shift.day0')
}

function daysLabel(item: Shift) {
  if (!shiftHasDaySchedule(item)) return t('shift.allDays')
  const days = shiftDays(item)
  if (days.length === 7) return t('shift.allDays')
  return days.map(weekdayLabel).join(' · ')
}

function timesLabel(item: Shift) {
  if (!shiftHasDaySchedule(item) || shiftUsesSameTime(item)) return shiftTimeRange(item)
  return shiftSchedules(item)
    .map((row) => `${weekdayLabel(row.dayOfWeek)} ${toTimeInput(row.startTime)}-${toTimeInput(row.endTime)}`)
    .join(' · ')
}

async function load() {
  branches.value = await branchesApi.list()
  items.value = await shiftsApi.list(branchId.value || undefined)
}

function resetForm() {
  editingId.value = null
  formError.value = ''
  form.branchId = branchId.value
  form.name = ''
  form.startTime = '09:00'
  form.endTime = '17:00'
  form.graceMinutes = 15
  form.overtimeRate = 1.5
  form.daysMode = 'all'
  form.days = [...WEEKDAYS]
  form.applySameTimeToAllDays = true
  form.dayTimes = emptyDayTimes()
}

function openCreate() {
  resetForm()
  showModal.value = true
}

function edit(item: Shift) {
  editingId.value = item.id
  formError.value = ''
  form.branchId = item.branchId || ''
  form.name = item.name
  form.startTime = toTimeInput(item.defaultStartTime || item.startTime)
  form.endTime = toTimeInput(item.defaultEndTime || item.endTime)
  form.graceMinutes = item.graceMinutes
  form.overtimeRate = item.overtimeRate
  const days = shiftHasDaySchedule(item) ? shiftDays(item) : [...WEEKDAYS]
  form.daysMode = days.length === 7 ? 'all' : 'specific'
  form.days = days
  form.applySameTimeToAllDays = shiftUsesSameTime(item)
  form.dayTimes = emptyDayTimes()
  for (const row of shiftSchedules(item)) {
    form.dayTimes[row.dayOfWeek] = {
      startTime: toTimeInput(row.startTime),
      endTime: toTimeInput(row.endTime),
    }
  }
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  resetForm()
}

function toggleDay(day: number) {
  if (form.days.includes(day)) form.days = form.days.filter((item) => item !== day)
  else form.days = [...form.days, day].sort((a, b) => a - b)
}

function validateSchedule() {
  const days = selectedDays.value
  if (!days.length) return t('shift.daysRequired')
  if (form.applySameTimeToAllDays) {
    if (!timeIsAfter(form.startTime, form.endTime)) return t('shift.endAfterStart')
    return ''
  }
  for (const day of days) {
    const row = form.dayTimes[day]
    if (!row?.startTime || !row?.endTime) return t('shift.dayTimesRequired')
    if (!timeIsAfter(row.startTime, row.endTime)) return t('shift.endAfterStart')
  }
  return ''
}

async function save() {
  formError.value = validateSchedule()
  if (formError.value) {
    toast.error(formError.value)
    return
  }
  try {
    const days = selectedDays.value
    const applySame = form.applySameTimeToAllDays
    const first = form.dayTimes[days[0]]
    const defaultStart = toApiTime(applySame ? form.startTime : first.startTime)
    const defaultEnd = toApiTime(applySame ? form.endTime : first.endTime)
    const payload = {
      branchId: form.branchId,
      name: form.name,
      startTime: defaultStart,
      endTime: defaultEnd,
      graceMinutes: form.graceMinutes,
      overtimeRate: form.overtimeRate,
      days,
      applySameTimeToAllDays: applySame,
      defaultStartTime: toApiTime(form.startTime) || defaultStart,
      defaultEndTime: toApiTime(form.endTime) || defaultEnd,
      daySchedules: days.map((day) => ({
        dayOfWeek: day,
        startTime: toApiTime(applySame ? form.startTime : form.dayTimes[day].startTime),
        endTime: toApiTime(applySame ? form.endTime : form.dayTimes[day].endTime),
      })),
    }
    if (editingId.value) await shiftsApi.update(editingId.value, payload)
    else await shiftsApi.create(payload)
    toast.ok(t('shift.saved'))
    closeModal()
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function remove(id: string) {
  if (!confirm(t('shift.deleteConfirm'))) return
  try {
    await shiftsApi.remove(id)
    toast.ok(t('shift.deleted'))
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
  <PageHeader :title="t('shift.title')" :subtitle="t('shift.subtitle')" :crumb="t('common.employees')">
    <button v-if="canManageShifts()" class="btn btn-primary" type="button" @click="openCreate">{{ t('shift.add') }}</button>
  </PageHeader>

  <div class="card stack">
    <select v-model="branchId" @change="load">
      <option value="">{{ t('shift.allBranches') }}</option>
      <option v-for="branch in branches" :key="branch.id" :value="branch.id">{{ branch.name }}</option>
    </select>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>{{ t('shift.shift') }}</th>
            <th>{{ t('shift.branch') }}</th>
            <th>{{ t('shift.days') }}</th>
            <th>{{ t('shift.time') }}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id">
            <td>{{ item.name }}</td>
            <td>{{ item.branchName }}</td>
            <td>{{ daysLabel(item) }}</td>
            <td>{{ timesLabel(item) }}</td>
            <td class="row">
              <button v-if="canManageShifts()" class="btn btn-sm" type="button" @click="edit(item)">{{ t('common.edit') }}</button>
              <button v-if="has(PERM.shiftsDelete)" class="btn btn-sm btn-danger" type="button" @click="remove(item.id)">{{ t('shift.delete') }}</button>
            </td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!items.length" :title="t('shift.empty')" />
    </div>
  </div>

  <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
    <form class="modal modal-wide" @submit.prevent="save">
      <h3>{{ editingId ? t('shift.edit') : t('shift.new') }}</h3>
      <label>{{ t('shift.branch') }}
        <select v-model="form.branchId" required>
          <option value="">{{ t('shift.selectBranch') }}</option>
          <option v-for="branch in branches" :key="branch.id" :value="branch.id">{{ branch.name }}</option>
        </select>
      </label>
      <label>{{ t('shift.name') }} <input v-model="form.name" required /></label>

      <div class="stack">
        <strong>{{ t('shift.workDays') }}</strong>
        <div class="row">
          <label class="check-item">
            <input v-model="form.daysMode" type="radio" value="all" />
            {{ t('shift.allDays') }}
          </label>
          <label class="check-item">
            <input v-model="form.daysMode" type="radio" value="specific" />
            {{ t('shift.specificDays') }}
          </label>
        </div>
        <div v-if="form.daysMode === 'specific'" class="day-chips">
          <button
            v-for="day in WEEKDAYS"
            :key="day"
            class="day-chip"
            :class="{ 'is-on': form.days.includes(day) }"
            type="button"
            @click="toggleDay(day)"
          >
            {{ weekdayLabel(day) }}
          </button>
        </div>
      </div>

      <label class="check-item">
        <input v-model="form.applySameTimeToAllDays" type="checkbox" />
        {{ t('shift.sameTime') }}
      </label>

      <div v-if="form.applySameTimeToAllDays" class="grid-2">
        <label>{{ t('shift.start') }} <input v-model="form.startTime" type="time" required /></label>
        <label>{{ t('shift.end') }} <input v-model="form.endTime" type="time" required /></label>
      </div>
      <div v-else class="day-schedule">
        <div v-for="day in selectedDays" :key="day" class="day-schedule__row">
          <strong>{{ weekdayLabel(day) }}</strong>
          <label>{{ t('shift.start') }} <input v-model="form.dayTimes[day].startTime" type="time" required /></label>
          <label>{{ t('shift.end') }} <input v-model="form.dayTimes[day].endTime" type="time" required /></label>
        </div>
      </div>
      <p class="muted">{{ t('shift.overnightHint') }}</p>
      <p v-if="formError" class="alert">{{ formError }}</p>

      <div class="grid-2">
        <label>{{ t('shift.grace') }} <input v-model.number="form.graceMinutes" type="number" /></label>
        <label>{{ t('shift.overtime') }} <input v-model.number="form.overtimeRate" type="number" step="0.1" /></label>
      </div>
      <div class="row">
        <button class="btn btn-primary">{{ t('shift.save') }}</button>
        <button class="btn btn-ghost" type="button" @click="closeModal">{{ t('shift.cancel') }}</button>
      </div>
    </form>
  </div>
</template>
