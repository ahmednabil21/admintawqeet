<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BriefcaseBusiness, Clock3, UserPlus, Users } from '@lucide/vue'
import { dashboardApi } from '@/api/dashboard'
import { employeesApi } from '@/api/employees'
import type { DashboardSummary, Employee } from '@/api/types'
import DonutChart from '@/components/kit/DonutChart.vue'
import KpiTile from '@/components/kit/KpiTile.vue'
import LineChart from '@/components/kit/LineChart.vue'
import BranchTags from '@/components/BranchTags.vue'
import EmptyState from '@/components/EmptyState.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { useAuthStore } from '@/stores/auth'
import { formatClock, formatDate, formatTime } from '@/utils/dates'
import { mediaUrl } from '@/utils/form'
import { employeeBranchNames, employeeHasBranchName } from '@/utils/branches'
import { messageOf } from '@/utils/errors'

const router = useRouter()
const auth = useAuthStore()
const { t } = useI18n()
const data = ref<DashboardSummary | null>(null)
const employees = ref<Employee[]>([])
const search = ref('')
const office = ref('')
const job = ref('')
const status = ref('')
const error = ref('')
const loading = ref(true)

const firstName = computed(() => auth.user?.fullName?.split(' ')[0] || t('dash.there'))

const filtered = computed(() => {
  return employees.value.filter((item) => {
    const hay = `${item.fullName} ${item.email} ${item.jobTitle || ''}`.toLowerCase()
    if (search.value && !hay.includes(search.value.toLowerCase())) return false
    if (office.value && !employeeHasBranchName(item, office.value)) return false
    if (job.value && item.jobTitle !== job.value) return false
    if (status.value === 'active' && !item.isActive) return false
    if (status.value === 'inactive' && item.isActive) return false
    return true
  })
})

const offices = computed(() => [...new Set(employees.value.flatMap((item) => employeeBranchNames(item)))])
const jobs = computed(() => [...new Set(employees.value.map((item) => item.jobTitle).filter(Boolean))] as string[])

const donut = computed(() => {
  if (!data.value) return []
  return [
    { label: t('dash.present'), value: data.value.presentCount, color: '#22c55e' },
    { label: t('dash.late'), value: data.value.lateCount, color: '#eab308' },
    { label: t('dash.absent'), value: data.value.absentCount, color: '#f97316' },
    { label: t('dash.onLeave'), value: data.value.onLeaveCount, color: '#3b82f6' },
  ]
})

onMounted(async () => {
  try {
    data.value = await dashboardApi.summary()
    employees.value = await employeesApi.list()
  } catch (err) {
    error.value = messageOf(err)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="home-head">
    <div>
      <h1>{{ t('dash.hi', { name: firstName }) }}</h1>
      <p>{{ t('dash.report') }}</p>
    </div>
  </div>
  <p v-if="error" class="alert">{{ error }}</p>
  <div v-if="loading" class="kpi-grid">
    <div v-for="n in 4" :key="n" class="skeleton" />
  </div>
  <section v-else-if="data" class="home-split">
    <div class="kpi-grid">
      <KpiTile :label="t('dash.totalEmployees')" :value="data.totalEmployees" :trend="t('dash.todayAttendance', { value: data.attendancePercentage })" @click="router.push('/employees')">
        <template #icon><Users :size="18" /></template>
      </KpiTile>
      <KpiTile :label="t('dash.present')" :value="data.presentCount" :trend="t('dash.onTime')" @click="router.push('/attendance')">
        <template #icon><Clock3 :size="18" /></template>
      </KpiTile>
      <KpiTile :label="t('dash.late')" :value="data.lateCount" :trend="t('dash.needsReview')" trend-down @click="router.push('/attendance')">
        <template #icon><UserPlus :size="18" /></template>
      </KpiTile>
      <KpiTile :label="t('dash.onLeave')" :value="data.onLeaveCount" :trend="t('dash.absentCount', { value: data.absentCount })" trend-down @click="router.push('/leaves')">
        <template #icon><BriefcaseBusiness :size="18" /></template>
      </KpiTile>
    </div>
    <article class="card">
      <div class="row">
        <h3>{{ t('dash.teamPerformance') }}</h3>
        <span class="spacer" />
        <span class="muted">{{ t('dash.today') }}</span>
      </div>
      <LineChart
        :labels="[t('dash.present'), t('dash.late'), t('dash.absent'), t('dash.leave')]"
        :series="[
          { name: t('dash.attendance'), color: '#22c55e', values: [data.presentCount, data.lateCount, data.absentCount, data.onLeaveCount] },
          { name: t('dash.workforce'), color: '#eab308', values: [data.totalEmployees, data.presentCount, data.lateCount, data.onLeaveCount] },
        ]"
      />
    </article>
  </section>

  <div v-if="data" class="chart-grid">
    <article class="card stack">
      <div class="row">
        <h3>{{ t('dash.employees') }}</h3>
        <span class="spacer" />
        <input v-model="search" :placeholder="t('dash.searchEmployee')" style="max-width: 220px" />
      </div>
      <div class="filter-row">
        <select v-model="office">
          <option value="">{{ t('dash.allOffices') }}</option>
          <option v-for="item in offices" :key="item" :value="item">{{ item }}</option>
        </select>
        <select v-model="job">
          <option value="">{{ t('dash.allJobTitles') }}</option>
          <option v-for="item in jobs" :key="item" :value="item">{{ item }}</option>
        </select>
        <select v-model="status">
          <option value="">{{ t('dash.allStatus') }}</option>
          <option value="active">{{ t('dash.active') }}</option>
          <option value="inactive">{{ t('dash.inactive') }}</option>
        </select>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{{ t('dash.employeeName') }}</th>
              <th>{{ t('dash.jobTitle') }}</th>
              <th>{{ t('dash.lineManager') }}</th>
              <th>{{ t('dash.department') }}</th>
              <th>{{ t('dash.office') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filtered.slice(0, 6)" :key="item.id">
              <td>
                <RouterLink class="person" :to="`/employees/${item.id}`">
                  <div class="avatar avatar-sm">
                    <img v-if="item.avatarUrl" :src="mediaUrl(item.avatarUrl)" alt="" />
                    <span v-else>{{ item.fullName.slice(0, 1) }}</span>
                  </div>
                  <div>{{ item.fullName }}<div class="muted">{{ item.email }}</div></div>
                </RouterLink>
              </td>
              <td>{{ item.jobTitle || '—' }}</td>
              <td>{{ item.managerName || '—' }}</td>
              <td>{{ item.department || '—' }}</td>
              <td><BranchTags :employee="item" /></td>
            </tr>
          </tbody>
        </table>
        <EmptyState v-if="!filtered.length" :title="t('dash.noEmployees')" :hint="t('dash.noEmployeesHint')" />
      </div>
    </article>
    <article class="card stack">
      <div class="row">
        <h3>{{ t('dash.totalEmployee') }}</h3>
        <span class="spacer" />
        <span class="muted">{{ t('dash.today') }}</span>
      </div>
      <DonutChart :slices="donut" :center-label="t('dash.today')" />
      <div class="kv">
        <p><strong>{{ t('dash.checkIn') }}</strong><span class="checkin-clock">{{ data.myAttendance?.checkInAt ? formatClock(data.myAttendance.checkInAt) : '—' }}</span></p>
        <p><strong>{{ t('dash.checkOut') }}</strong><span>{{ formatTime(data.myAttendance?.checkOutAt) }}</span></p>
      </div>
      <StatusBadge :value="data.myAttendance?.status" />
    </article>
  </div>

  <article v-if="data" class="card stack">
    <h3>{{ t('dash.checklistTodos') }}</h3>
    <div v-for="task in data.recentTasks" :key="task.id" class="note-item">
      <div class="grow">
        <strong>{{ task.title }}</strong>
        <div class="muted">{{ formatDate(task.dueDate) }}</div>
      </div>
      <StatusBadge :value="task.status" />
    </div>
    <EmptyState v-if="!data.recentTasks.length" :title="t('dash.noTasks')" :hint="t('dash.noTasksHint')" />
  </article>
</template>
