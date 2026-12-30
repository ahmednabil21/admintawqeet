<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { branchesApi } from '@/api/branches'
import { employeesApi } from '@/api/employees'
import type { Branch, Employee } from '@/api/types'
import ActionsMenu from '@/components/ActionsMenu.vue'
import DonutChart from '@/components/kit/DonutChart.vue'
import BranchTags from '@/components/BranchTags.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { useToastStore } from '@/stores/toast'
import { mediaUrl } from '@/utils/form'
import { labelOf } from '@/utils/labels'
import { messageOf } from '@/utils/errors'

const toast = useToastStore()
const { t } = useI18n()
const items = ref<Employee[]>([])
const branches = ref<Branch[]>([])
const search = ref('')
const branchId = ref('')
const department = ref('')
const jobTitle = ref('')
const status = ref('')

const departments = computed(() => [...new Set(items.value.map((item) => item.department).filter(Boolean))] as string[])
const jobs = computed(() => [...new Set(items.value.map((item) => item.jobTitle).filter(Boolean))] as string[])

const filtered = computed(() => items.value.filter((item) => {
  if (department.value && item.department !== department.value) return false
  if (jobTitle.value && item.jobTitle !== jobTitle.value) return false
  if (status.value === 'active' && !item.isActive) return false
  if (status.value === 'inactive' && item.isActive) return false
  return true
}))

const donut = computed(() => {
  const counts = new Map<string, number>()
  for (const item of filtered.value) {
    const key = item.department || item.branchName || t('common.others')
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  const colors = ['#8b5cf6', '#22c55e', '#eab308', '#3b82f6', '#f97316']
  return [...counts.entries()].slice(0, 5).map(([label, value], index) => ({
    label,
    value,
    color: colors[index % colors.length],
  }))
})

async function load() {
  try {
    items.value = await employeesApi.list({ search: search.value || undefined, branchId: branchId.value || undefined })
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function remove(id: string) {
  if (!confirm(t('emp.deactivateConfirm'))) return
  try {
    await employeesApi.remove(id)
    toast.ok(t('emp.deactivated'))
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

onMounted(async () => {
  branches.value = await branchesApi.list()
  await load()
})
</script>

<template>
  <PageHeader :title="t('emp.headcount')" :subtitle="t('emp.employees')" :crumb="t('common.dashboard')">
    <RouterLink class="btn btn-dark" to="/employees/new">{{ t('emp.add') }}</RouterLink>
  </PageHeader>
  <div class="filter-row">
    <select v-model="status">
      <option value="">{{ t('dash.allStatus') }}</option>
      <option value="active">{{ t('dash.active') }}</option>
      <option value="inactive">{{ t('dash.inactive') }}</option>
    </select>
    <select v-model="department">
      <option value="">{{ t('emp.allDepartments') }}</option>
      <option v-for="item in departments" :key="item" :value="item">{{ item }}</option>
    </select>
    <select v-model="jobTitle">
      <option value="">{{ t('emp.allJobs') }}</option>
      <option v-for="item in jobs" :key="item" :value="item">{{ item }}</option>
    </select>
    <select v-model="branchId" @change="load">
      <option value="">{{ t('emp.allOffice') }}</option>
      <option v-for="branch in branches" :key="branch.id" :value="branch.id">{{ branch.name }}</option>
    </select>
    <input v-model="search" :placeholder="t('dash.searchEmployee')" @keyup.enter="load" />
  </div>
  <article class="card">
    <DonutChart :slices="donut" :center-label="t('emp.employees')" />
  </article>
  <section v-if="filtered.length" class="stack">
    <h3>{{ t('emp.profiles') }}</h3>
    <div class="profile-cards">
      <RouterLink v-for="item in filtered" :key="item.id" class="profile-card" :to="`/employees/${item.id}`">
        <div class="person">
          <div class="avatar">
            <img v-if="item.avatarUrl" :src="mediaUrl(item.avatarUrl)" alt="" />
            <span v-else>{{ item.fullName.slice(0, 1) }}</span>
          </div>
          <div>
            <strong>{{ item.fullName }}</strong>
            <div class="muted">{{ item.jobTitle || labelOf(item.role) }}</div>
          </div>
        </div>
        <div class="muted">{{ item.department || '—' }}</div>
        <BranchTags :employee="item" />
        <span class="badge" :class="item.isActive ? 'badge-success' : 'badge-warning'">
          {{ item.isActive ? t('emp.active') : t('emp.inactive') }}
        </span>
        <span class="btn btn-sm btn-ghost">{{ t('emp.viewProfile') }}</span>
      </RouterLink>
    </div>
  </section>
  <div class="card table-wrap">
    <table>
      <thead>
        <tr>
          <th>{{ t('dash.employeeName') }}</th>
          <th>{{ t('emp.employeeId') }}</th>
          <th>{{ t('dash.department') }}</th>
          <th>{{ t('emp.employeeType') }}</th>
          <th>{{ t('dash.office') }}</th>
          <th>{{ t('dash.jobTitle') }}</th>
          <th>{{ t('emp.status') }}</th>
          <th>{{ t('emp.actions') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in filtered" :key="item.id">
          <td>
            <RouterLink class="person" :to="`/employees/${item.id}`">
              <div class="avatar avatar-sm">
                <img v-if="item.avatarUrl" :src="mediaUrl(item.avatarUrl)" alt="" />
                <span v-else>{{ item.fullName.slice(0, 1) }}</span>
              </div>
              <div>{{ item.fullName }}<div class="muted">{{ item.email }}</div></div>
            </RouterLink>
          </td>
          <td>{{ item.id.slice(0, 8).toUpperCase() }}</td>
          <td>{{ item.department || '—' }}</td>
          <td>{{ labelOf(item.role) }}</td>
          <td><BranchTags :employee="item" /></td>
          <td>{{ item.jobTitle || '—' }}</td>
          <td>
            <span class="badge" :class="item.isActive ? 'badge-success' : 'badge-warning'">
              {{ item.isActive ? t('emp.active') : t('emp.inactive') }}
            </span>
          </td>
          <td>
            <ActionsMenu :label="t('emp.actions')">
              <RouterLink role="menuitem" :to="`/employees/${item.id}`">{{ t('emp.profile') }}</RouterLink>
              <RouterLink role="menuitem" :to="`/employees/${item.id}/edit`">{{ t('emp.edit') }}</RouterLink>
              <RouterLink role="menuitem" :to="`/employees/${item.id}/devices`">{{ t('emp.devices') }}</RouterLink>
              <RouterLink role="menuitem" :to="`/employees/${item.id}/face`">{{ t('emp.face') }}</RouterLink>
              <button class="is-danger" role="menuitem" type="button" @click="remove(item.id)">{{ t('emp.delete') }}</button>
            </ActionsMenu>
          </td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!filtered.length" :title="t('dash.noEmployees')" :hint="t('emp.noEmployeesHint')" />
  </div>
</template>
