<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { expensesApi } from '@/api/expenses'
import { employeesApi } from '@/api/employees'
import type { Employee, ExpenseBalances, WorkExpense } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { formatDateTime } from '@/utils/dates'
import { messageOf } from '@/utils/errors'
import { mediaUrl } from '@/utils/form'

const { has } = usePermission()
const toast = useToastStore()
const { t } = useI18n()
const items = ref<WorkExpense[]>([])
const employees = ref<Employee[]>([])
const employeeId = ref('')
const balances = ref<ExpenseBalances | null>(null)
const invoice = ref<File | null>(null)
const form = reactive({
  name: '',
  type: '',
  quantity: 1,
  amount: 0,
  notes: '',
  source: 'ManagerAdvance' as 'ManagerAdvance' | 'PersonalWallet',
})
const canManage = computed(() => has(PERM.expensesManage))
const available = computed(() => form.source === 'ManagerAdvance'
  ? (balances.value?.advanceBalance ?? 0)
  : (balances.value?.personalWalletBalance ?? 0))
const insufficient = computed(() => Number(form.amount) > available.value)

function sourceLabel(value?: string | null) {
  return value === 'PersonalWallet' ? t('expense.personalWallet') : t('expense.managerAdvance')
}

async function load() {
  items.value = canManage.value
    ? await expensesApi.list(employeeId.value || undefined)
    : await expensesApi.mine()
  balances.value = await expensesApi.balances()
  if (canManage.value && !employees.value.length) {
    employees.value = await employeesApi.list()
  }
}

async function create() {
  if (!invoice.value) {
    toast.error(t('expense.invoiceRequired'))
    return
  }
  if (insufficient.value) {
    toast.error(form.source === 'ManagerAdvance' ? t('expense.advanceInsufficient') : t('expense.walletInsufficient'))
    return
  }
  try {
    await expensesApi.create({
      name: form.name,
      type: form.type,
      quantity: Number(form.quantity),
      amount: Number(form.amount),
      notes: form.notes || undefined,
      source: form.source,
      invoice: invoice.value,
    })
    toast.ok(t('expense.saved'))
    form.name = ''
    form.type = ''
    form.quantity = 1
    form.amount = 0
    form.notes = ''
    form.source = 'ManagerAdvance'
    invoice.value = null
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
  <PageHeader :title="t('expense.title')" :subtitle="t('expense.subtitle')" :crumb="t('common.dashboard')" />

  <div class="grid-2">
    <div class="card stack">
      <p class="muted">{{ t('expense.advanceBalance') }}</p>
      <h3>{{ balances?.advanceBalance ?? 0 }}</h3>
    </div>
    <div class="card stack">
      <p class="muted">{{ t('expense.walletBalance') }}</p>
      <h3>{{ balances?.personalWalletBalance ?? 0 }}</h3>
    </div>
  </div>

  <form class="card stack" @submit.prevent="create">
    <h3>{{ t('expense.new') }}</h3>
    <div class="grid-2">
      <label>{{ t('expense.name') }} <input v-model="form.name" required /></label>
      <label>{{ t('expense.type') }} <input v-model="form.type" required /></label>
      <label>{{ t('expense.quantity') }} <input v-model.number="form.quantity" type="number" min="1" required /></label>
      <label>{{ t('expense.amount') }} <input v-model.number="form.amount" type="number" min="0.01" step="0.01" required /></label>
      <label>{{ t('expense.source') }}
        <select v-model="form.source">
          <option value="ManagerAdvance">{{ t('expense.managerAdvance') }}</option>
          <option value="PersonalWallet">{{ t('expense.personalWallet') }}</option>
        </select>
      </label>
      <label>{{ t('expense.invoice') }}
        <input type="file" accept="image/*" required @change="invoice = ($event.target as HTMLInputElement).files?.[0] || null" />
      </label>
    </div>
    <label>{{ t('expense.notes') }} <textarea v-model="form.notes" rows="3" /></label>
    <p v-if="insufficient" class="muted">{{ form.source === 'ManagerAdvance' ? t('expense.advanceInsufficient') : t('expense.walletInsufficient') }}</p>
    <button class="btn btn-primary" :disabled="insufficient">{{ t('expense.save') }}</button>
  </form>

  <div v-if="canManage" class="card stack">
    <label>{{ t('expense.employee') }}
      <select v-model="employeeId" @change="load">
        <option value="">{{ t('expense.allEmployees') }}</option>
        <option v-for="item in employees" :key="item.id" :value="item.id">{{ item.fullName }}</option>
      </select>
    </label>
  </div>

  <div class="card table-wrap">
    <table>
      <thead>
        <tr>
          <th>{{ t('expense.invoice') }}</th>
          <th>{{ t('expense.name') }}</th>
          <th>{{ t('expense.employee') }}</th>
          <th>{{ t('expense.type') }}</th>
          <th>{{ t('expense.quantity') }}</th>
          <th>{{ t('expense.amount') }}</th>
          <th>{{ t('expense.source') }}</th>
          <th>{{ t('expense.createdAt') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td>
            <a v-if="item.invoicePhotoUrl" :href="mediaUrl(item.invoicePhotoUrl)" target="_blank" rel="noreferrer">
              <img class="custody-thumb" :src="mediaUrl(item.invoicePhotoUrl)" alt="" />
            </a>
            <span v-else class="muted">—</span>
          </td>
          <td>{{ item.name }}</td>
          <td>{{ item.employeeName }}</td>
          <td>{{ item.type }}</td>
          <td>{{ item.quantity }}</td>
          <td>{{ item.amount }}</td>
          <td>{{ sourceLabel(item.source) }}</td>
          <td>{{ formatDateTime(item.createdAt) }}</td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!items.length" :title="t('expense.empty')" :hint="t('expense.emptyHint')" />
  </div>
</template>
