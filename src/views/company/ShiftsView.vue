<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { branchesApi } from '@/api/branches'
import { shiftsApi } from '@/api/shifts'
import type { Branch, Shift } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { toApiTime, toTimeInput } from '@/utils/dates'
import { messageOf } from '@/utils/errors'

const auth = useAuthStore()
const toast = useToastStore()
const { t } = useI18n()
const branches = ref<Branch[]>([])
const items = ref<Shift[]>([])
const branchId = ref('')
const editingId = ref<string | null>(null)
const form = reactive({ branchId: '', name: '', startTime: '09:00', endTime: '17:00', graceMinutes: 15, overtimeRate: 1.5 })

async function load() {
  branches.value = await branchesApi.list()
  items.value = await shiftsApi.list(branchId.value || undefined)
}

function edit(item: Shift) {
  editingId.value = item.id
  form.branchId = item.branchId || ''
  form.name = item.name
  form.startTime = toTimeInput(item.startTime)
  form.endTime = toTimeInput(item.endTime)
  form.graceMinutes = item.graceMinutes
  form.overtimeRate = item.overtimeRate
}

async function save() {
  try {
    const payload = { ...form, startTime: toApiTime(form.startTime), endTime: toApiTime(form.endTime) }
    if (editingId.value) await shiftsApi.update(editingId.value, payload)
    else await shiftsApi.create(payload)
    toast.ok(t('shift.saved'))
    editingId.value = null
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
  <PageHeader :title="t('shift.title')" :subtitle="t('shift.subtitle')" :crumb="t('common.employees')" />
  <div class="grid-2">
    <form class="card stack" @submit.prevent="save">
      <h3>{{ editingId ? t('shift.edit') : t('shift.new') }}</h3>
      <label>{{ t('shift.branch') }}
        <select v-model="form.branchId" required>
          <option value="">{{ t('shift.selectBranch') }}</option>
          <option v-for="branch in branches" :key="branch.id" :value="branch.id">{{ branch.name }}</option>
        </select>
      </label>
      <label>{{ t('shift.name') }} <input v-model="form.name" required /></label>
      <div class="grid-2">
        <label>{{ t('shift.start') }} <input v-model="form.startTime" type="time" required /></label>
        <label>{{ t('shift.end') }} <input v-model="form.endTime" type="time" required /></label>
      </div>
      <div class="grid-2">
        <label>{{ t('shift.grace') }} <input v-model.number="form.graceMinutes" type="number" /></label>
        <label>{{ t('shift.overtime') }} <input v-model.number="form.overtimeRate" type="number" step="0.1" /></label>
      </div>
      <button class="btn btn-primary">{{ t('shift.save') }}</button>
    </form>
    <div class="card stack">
      <select v-model="branchId" @change="load">
        <option value="">{{ t('shift.allBranches') }}</option>
        <option v-for="branch in branches" :key="branch.id" :value="branch.id">{{ branch.name }}</option>
      </select>
      <div class="table-wrap">
        <table>
          <thead><tr><th>{{ t('shift.shift') }}</th><th>{{ t('shift.branch') }}</th><th>{{ t('shift.time') }}</th><th></th></tr></thead>
          <tbody>
            <tr v-for="item in items" :key="item.id">
              <td>{{ item.name }}</td>
              <td>{{ item.branchName }}</td>
              <td>{{ toTimeInput(item.startTime) }} - {{ toTimeInput(item.endTime) }}</td>
              <td class="row">
                <button class="btn btn-sm" type="button" @click="edit(item)">{{ t('common.edit') }}</button>
                <button v-if="auth.isAdmin" class="btn btn-sm btn-danger" type="button" @click="remove(item.id)">{{ t('shift.delete') }}</button>
              </td>
            </tr>
          </tbody>
        </table>
        <EmptyState v-if="!items.length" :title="t('shift.empty')" />
      </div>
    </div>
  </div>
</template>
