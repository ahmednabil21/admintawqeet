<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { employeesApi } from '@/api/employees'
import type { Employee, MoneyItem } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { useToastStore } from '@/stores/toast'
import { formatDate } from '@/utils/dates'
import { messageOf } from '@/utils/errors'

const props = defineProps<{
  title: string
  list: (params?: { employeeId?: string; month?: number; year?: number }) => Promise<MoneyItem[]>
  create: (payload: { employeeId: string; amount: number; note?: string; date?: string }) => Promise<MoneyItem>
  update: (id: string, payload: { employeeId: string; amount: number; note?: string; date: string }) => Promise<MoneyItem>
  remove: (id: string) => Promise<string>
}>()

const toast = useToastStore()
const { t } = useI18n()
const items = ref<MoneyItem[]>([])
const employees = ref<Employee[]>([])
const editingId = ref<string | null>(null)
const form = reactive({ employeeId: '', amount: 0, note: '', date: '' })

async function load() {
  items.value = await props.list()
}

async function save() {
  try {
    if (editingId.value) await props.update(editingId.value, { ...form, date: form.date })
    else await props.create(form)
    toast.ok(t('money.saved'))
    editingId.value = null
    form.amount = 0
    form.note = ''
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

function edit(item: MoneyItem) {
  editingId.value = item.id
  form.employeeId = item.employeeId
  form.amount = item.amount
  form.note = item.note || ''
  form.date = item.date
}

async function destroy(id: string) {
  if (!confirm(t('money.deleteConfirm'))) return
  try {
    await props.remove(id)
    toast.ok(t('money.deleted'))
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
  <PageHeader :title="title" :crumb="t('common.payroll')" />
  <form class="card stack" @submit.prevent="save">
    <h3>{{ editingId ? t('money.editRecord') : t('money.newRecord') }}</h3>
    <div class="grid-3">
      <label>{{ t('money.employee') }}
        <select v-model="form.employeeId" required>
          <option value="">{{ t('money.selectEmployee') }}</option>
          <option v-for="item in employees" :key="item.id" :value="item.id">{{ item.fullName }}</option>
        </select>
      </label>
      <label>{{ t('money.amount') }} <input v-model.number="form.amount" type="number" required /></label>
      <label>{{ t('money.date') }} <input v-model="form.date" type="date" :required="Boolean(editingId)" /></label>
      <label>{{ t('money.note') }} <input v-model="form.note" /></label>
    </div>
    <button class="btn btn-primary">{{ t('money.save') }}</button>
  </form>
  <div class="card table-wrap">
    <table>
      <thead><tr><th>{{ t('money.employee') }}</th><th>{{ t('money.amount') }}</th><th>{{ t('money.date') }}</th><th>{{ t('money.note') }}</th><th></th></tr></thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td><RouterLink :to="`/employees/${item.employeeId}`">{{ item.employeeName }}</RouterLink></td>
          <td>{{ item.amount }}</td>
          <td>{{ formatDate(item.date) }}</td>
          <td>{{ item.note || '—' }}</td>
          <td class="row">
            <button class="btn btn-sm" type="button" @click="edit(item)">{{ t('money.edit') }}</button>
            <button class="btn btn-sm btn-danger" type="button" @click="destroy(item.id)">{{ t('money.delete') }}</button>
          </td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!items.length" :title="t('money.empty')" />
  </div>
</template>
