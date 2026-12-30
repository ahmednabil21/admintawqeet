<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { dashboardApi } from '@/api/dashboard'
import { employeesApi } from '@/api/employees'
import type { DashboardSummary, Employee } from '@/api/types'
import DonutChart from '@/components/kit/DonutChart.vue'
import BranchTags from '@/components/BranchTags.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { mediaUrl } from '@/utils/form'
import { messageOf } from '@/utils/errors'

const { t } = useI18n()
const data = ref<DashboardSummary | null>(null)
const employees = ref<Employee[]>([])
const error = ref('')

const donut = computed(() => {
  if (!data.value) return []
  return [
    { label: t('report.present'), value: data.value.presentCount, color: '#22c55e' },
    { label: t('report.late'), value: data.value.lateCount, color: '#eab308' },
    { label: t('report.absent'), value: data.value.absentCount, color: '#f97316' },
    { label: t('report.onLeave'), value: data.value.onLeaveCount, color: '#3b82f6' },
  ]
})

onMounted(async () => {
  try {
    data.value = await dashboardApi.summary()
    employees.value = await employeesApi.list()
  } catch (err) {
    error.value = messageOf(err)
  }
})
</script>

<template>
  <PageHeader :title="t('report.title')" :subtitle="t('report.subtitle')" :crumb="t('common.dashboard')" />
  <p v-if="error" class="alert">{{ error }}</p>
  <div v-if="data" class="kpi-grid">
    <article class="kpi-tile">
      <div class="kpi-tile__value numeral">{{ data.totalEmployees }}</div>
      <div class="kpi-tile__label">{{ t('report.totalEmployees') }}</div>
    </article>
    <article class="kpi-tile">
      <div class="kpi-tile__value numeral">{{ data.presentCount }}</div>
      <div class="kpi-tile__label">{{ t('report.presentToday') }}</div>
    </article>
    <article class="kpi-tile">
      <div class="kpi-tile__value numeral">{{ data.attendancePercentage }}%</div>
      <div class="kpi-tile__label">{{ t('report.attendanceRate') }}</div>
    </article>
    <article class="kpi-tile">
      <div class="kpi-tile__value numeral">{{ data.onLeaveCount }}</div>
      <div class="kpi-tile__label">{{ t('report.onLeave') }}</div>
    </article>
  </div>
  <article v-if="data" class="card">
    <DonutChart :slices="donut" :center-label="t('dash.today')" />
  </article>
  <div class="card table-wrap">
    <table>
      <thead>
        <tr>
          <th>{{ t('report.employeeName') }}</th>
          <th>{{ t('report.department') }}</th>
          <th>{{ t('report.office') }}</th>
          <th>{{ t('report.jobTitle') }}</th>
          <th>{{ t('report.status') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in employees" :key="item.id">
          <td>
            <RouterLink class="person" :to="`/employees/${item.id}`">
              <div class="avatar avatar-sm">
                <img v-if="item.avatarUrl" :src="mediaUrl(item.avatarUrl)" alt="" />
                <span v-else>{{ item.fullName.slice(0, 1) }}</span>
              </div>
              <div>{{ item.fullName }}<div class="muted">{{ item.email }}</div></div>
            </RouterLink>
          </td>
          <td>{{ item.department || '—' }}</td>
          <td><BranchTags :employee="item" /></td>
          <td>{{ item.jobTitle || '—' }}</td>
          <td><span class="badge" :class="item.isActive ? 'badge-success' : 'badge-muted'">{{ item.isActive ? t('emp.active') : t('emp.inactive') }}</span></td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!employees.length" :title="t('dash.noEmployees')" />
  </div>
</template>
