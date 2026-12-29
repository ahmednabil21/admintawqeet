<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { payrollApi } from '@/api/payroll'
import type { PayrollItem, Payslip } from '@/api/types'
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
const now = new Date()
const month = ref(now.getMonth() + 1)
const year = ref(now.getFullYear())
const items = ref<PayrollItem[]>([])
const payslip = ref<Payslip | null>(null)

async function load() {
  try {
    items.value = await payrollApi.list({ month: month.value, year: year.value })
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function open(id: string) {
  try {
    payslip.value = await payrollApi.payslip(id)
  } catch (err) {
    toast.error(messageOf(err))
  }
}

onMounted(load)
</script>

<template>
  <PageHeader :title="t('slip.title')" :subtitle="t('slip.subtitle')" :crumb="t('common.payroll')" />
  <div class="card toolbar">
    <input v-model.number="month" type="number" min="1" max="12" />
    <input v-model.number="year" type="number" />
    <button class="btn btn-primary" type="button" @click="load">{{ t('pay.show') }}</button>
  </div>
  <div class="card table-wrap">
    <table>
      <thead><tr><th>{{ t('slip.employee') }}</th><th>{{ t('pay.netSalary') }}</th><th>{{ t('pay.status') }}</th><th></th></tr></thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td><RouterLink :to="`/employees/${item.employeeId}`">{{ item.employeeName }}</RouterLink></td>
          <td>{{ item.netSalary }}</td>
          <td><StatusBadge :value="item.status" /></td>
          <td><button class="btn btn-sm btn-dark" type="button" @click="open(item.id)">{{ t('slip.open') }}</button></td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!items.length" :title="t('slip.empty')" :hint="t('slip.emptyHint')" />
  </div>
  <article v-if="payslip" class="card stack">
    <h3>{{ payslip.employeeName }}</h3>
    <p class="muted">{{ payslip.jobTitle || t('emp.employee') }} · {{ payslip.department || '—' }}</p>
    <div class="kv">
      <p><strong>{{ t('slip.baseSalary') }}</strong><span>{{ payslip.baseSalary }}</span></p>
      <p><strong>{{ t('pay.overtime') }}</strong><span>{{ payslip.overtimeAmount }}</span></p>
      <p><strong>{{ t('pay.bonuses') }}</strong><span>{{ payslip.bonuses }}</span></p>
      <p><strong>{{ t('pay.deductions') }}</strong><span>{{ payslip.deductions }}</span></p>
      <p><strong>{{ t('pay.advances') }}</strong><span>{{ payslip.advancesDeduction }}</span></p>
      <p><strong>{{ t('slip.netSalary') }}</strong><span>{{ payslip.netSalary }}</span></p>
      <p><strong>{{ t('pay.paidAt') }}</strong><span>{{ formatDateTime(payslip.paidAt) }}</span></p>
    </div>
    <div v-for="item in payslip.adjustments" :key="item.id" class="note-item">
      <div class="grow">{{ labelOf(item.type) }} · {{ item.note || t('slip.adjustment') }}</div>
      <strong>{{ item.amount }}</strong>
    </div>
  </article>
</template>
