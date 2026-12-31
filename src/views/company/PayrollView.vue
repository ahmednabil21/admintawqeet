<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { employeesApi } from '@/api/employees'
import { payrollApi } from '@/api/payroll'
import type { Employee, PayrollItem, Payslip } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { formatDateTime } from '@/utils/dates'
import { labelOf } from '@/utils/labels'
import { messageOf } from '@/utils/errors'

const toast = useToastStore()
const { t } = useI18n()
const { has } = usePermission()
const canManagePayroll = computed(() => has(PERM.payrollManage))
const now = new Date()
const day = ref(now.getDate())
const month = ref(now.getMonth() + 1)
const year = ref(now.getFullYear())
const items = ref<PayrollItem[]>([])
const employees = ref<Employee[]>([])
const payslip = ref<Payslip | null>(null)
const adjustment = reactive({ employeeId: '', type: 'Advance', amount: 0, monthlyInstallment: 0, note: '', date: '' })

function isCalculated(status: string) {
  return status.trim().toLowerCase() === 'calculated'
}

async function load() {
  items.value = await payrollApi.list({ month: month.value, year: year.value })
}

async function run(action: () => Promise<unknown>, success: string) {
  try {
    await action()
    toast.ok(success)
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
  <PageHeader :title="t('pay.title')" :subtitle="t('pay.subtitle')" :crumb="t('common.dashboard')" />
  <div class="card toolbar">
    <input v-model.number="day" type="number" min="1" max="31" :placeholder="t('pay.day')" />
    <input v-model.number="month" type="number" min="1" max="12" />
    <input v-model.number="year" type="number" />
    <button class="btn" type="button" @click="load">{{ t('pay.show') }}</button>
    <button v-if="canManagePayroll" class="btn btn-primary" type="button" @click="run(() => payrollApi.calculate(month, year, day), t('pay.calculated'))">{{ t('pay.calculate') }}</button>
    <button v-if="canManagePayroll" class="btn btn-dark" type="button" @click="run(() => payrollApi.payMonth(month, year), t('pay.monthPaid'))">{{ t('pay.payMonth') }}</button>
  </div>
  <form v-if="canManagePayroll" class="card stack" @submit.prevent="run(() => payrollApi.createAdjustment({ ...adjustment, monthlyInstallment: adjustment.monthlyInstallment || undefined, date: adjustment.date || undefined }), t('pay.adjustmentAdded'))">
    <h3>{{ t('pay.newAdjustment') }}</h3>
    <div class="grid-3">
      <label>{{ t('pay.employee') }}
        <select v-model="adjustment.employeeId" required>
          <option value="">{{ t('pay.selectEmployee') }}</option>
          <option v-for="item in employees" :key="item.id" :value="item.id">{{ item.fullName }}</option>
        </select>
      </label>
      <label>{{ t('pay.type') }}
        <select v-model="adjustment.type">
          <option value="Advance">{{ t('pay.advance') }}</option>
          <option value="Bonus">{{ t('pay.bonus') }}</option>
          <option value="Deduction">{{ t('pay.deduction') }}</option>
          <option value="Penalty">{{ t('pay.penalty') }}</option>
        </select>
      </label>
      <label>{{ t('pay.amount') }} <input v-model.number="adjustment.amount" type="number" required /></label>
      <label>{{ t('pay.installment') }} <input v-model.number="adjustment.monthlyInstallment" type="number" /></label>
      <label>{{ t('pay.date') }} <input v-model="adjustment.date" type="date" /></label>
      <label>{{ t('pay.note') }} <input v-model="adjustment.note" /></label>
    </div>
    <button class="btn btn-primary">{{ t('pay.addAdjustment') }}</button>
  </form>
  <div class="card table-wrap">
    <table>
      <thead><tr><th>{{ t('pay.employee') }}</th><th>{{ t('pay.netSalary') }}</th><th>{{ t('pay.status') }}</th><th></th></tr></thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td><RouterLink :to="`/employees/${item.employeeId}`">{{ item.employeeName }}</RouterLink></td>
          <td>{{ item.netSalary }}</td>
          <td><StatusBadge :value="item.status" /></td>
          <td class="row">
            <button class="btn btn-sm" type="button" @click="payrollApi.payslip(item.id).then((value) => payslip = value).catch((err) => toast.error(messageOf(err)))">{{ t('pay.payslip') }}</button>
            <button
              v-if="canManagePayroll && isCalculated(item.status)"
              class="btn btn-sm btn-primary"
              type="button"
              @click="run(() => payrollApi.pay(item.id), t('pay.salaryPaid'))"
            >{{ t('pay.pay') }}</button>
          </td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!items.length" :title="t('pay.empty')" :hint="t('pay.emptyHint')" />
  </div>
  <div v-if="payslip" class="modal-backdrop" @click.self="payslip = null">
    <div class="modal">
      <h3>{{ t('pay.payslip') }} · {{ payslip.employeeName }}</h3>
      <div class="kv">
        <p><strong>{{ t('pay.base') }}</strong><span>{{ payslip.baseSalary }}</span></p>
        <p><strong>{{ t('pay.overtime') }}</strong><span>{{ payslip.overtimeAmount }}</span></p>
        <p><strong>{{ t('pay.bonuses') }}</strong><span>{{ payslip.bonuses }}</span></p>
        <p><strong>{{ t('pay.deductions') }}</strong><span>{{ payslip.deductions }}</span></p>
        <p><strong>{{ t('pay.advances') }}</strong><span>{{ payslip.advancesDeduction }}</span></p>
        <p><strong>{{ t('pay.net') }}</strong><span>{{ payslip.netSalary }}</span></p>
        <p><strong>{{ t('pay.paidAt') }}</strong><span>{{ formatDateTime(payslip.paidAt) }}</span></p>
      </div>
      <div v-for="item in payslip.adjustments" :key="item.id">{{ labelOf(item.type) }} — {{ item.amount }}</div>
      <button class="btn" type="button" @click="payslip = null">{{ t('pay.close') }}</button>
    </div>
  </div>
</template>
