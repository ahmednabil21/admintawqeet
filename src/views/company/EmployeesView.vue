<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search } from '@lucide/vue'
import { branchesApi } from '@/api/branches'
import { employeesApi } from '@/api/employees'
import type { Branch, Employee } from '@/api/types'
import ActionsMenu from '@/components/ActionsMenu.vue'
import DonutChart from '@/components/kit/DonutChart.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { mediaUrl } from '@/utils/form'
import { labelOf } from '@/utils/labels'
import { messageOf } from '@/utils/errors'

type SortKey = 'name' | 'id' | 'department' | 'email' | 'status'
type SortDir = 'asc' | 'desc'

const PAGE_SIZE = 10

const toast = useToastStore()
const { t, isRtl } = useI18n()
const { has } = usePermission()
const items = ref<Employee[]>([])
const branches = ref<Branch[]>([])
const search = ref('')
const branchId = ref('')
const department = ref('')
const jobTitle = ref('')
const status = ref('')
const sortKey = ref<SortKey>('name')
const sortDir = ref<SortDir>('asc')
const page = ref(1)

const departments = computed(() => [...new Set(items.value.map((item) => item.department).filter(Boolean))] as string[])
const jobs = computed(() => [...new Set(items.value.map((item) => item.jobTitle).filter(Boolean))] as string[])

const filtered = computed(() => items.value.filter((item) => {
  const query = search.value.trim().toLowerCase()
  if (query) {
    const haystack = [item.fullName, item.email, item.jobTitle, item.department, item.id]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    if (!haystack.includes(query)) return false
  }
  if (department.value && item.department !== department.value) return false
  if (jobTitle.value && item.jobTitle !== jobTitle.value) return false
  if (status.value === 'active' && !item.isActive) return false
  if (status.value === 'inactive' && item.isActive) return false
  return true
}))

const sorted = computed(() => {
  const list = [...filtered.value]
  const dir = sortDir.value === 'asc' ? 1 : -1
  list.sort((a, b) => compareEmployees(a, b, sortKey.value) * dir)
  return list
})

const total = computed(() => sorted.value.length)
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))
const paged = computed(() => {
  const start = (page.value - 1) * PAGE_SIZE
  return sorted.value.slice(start, start + PAGE_SIZE)
})
const rangeStart = computed(() => (total.value ? (page.value - 1) * PAGE_SIZE + 1 : 0))
const rangeEnd = computed(() => Math.min(page.value * PAGE_SIZE, total.value))
const visiblePages = computed(() => pageWindow(page.value, pageCount.value))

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

function employeeCode(item: Employee) {
  return item.id.slice(0, 8).toUpperCase()
}

function compareEmployees(a: Employee, b: Employee, key: SortKey) {
  if (key === 'status') return Number(a.isActive) - Number(b.isActive)
  const left = sortValue(a, key)
  const right = sortValue(b, key)
  return left.localeCompare(right, undefined, { sensitivity: 'base', numeric: true })
}

function sortValue(item: Employee, key: SortKey) {
  if (key === 'name') return item.fullName || ''
  if (key === 'id') return employeeCode(item)
  if (key === 'department') return item.department || ''
  return item.email || ''
}

function toggleSort(key: SortKey) {
  if (sortKey.value === key) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
    return
  }
  sortKey.value = key
  sortDir.value = 'asc'
}

function sortIcon(key: SortKey) {
  if (sortKey.value !== key) return ArrowUpDown
  return sortDir.value === 'asc' ? ArrowUp : ArrowDown
}

function pageWindow(current: number, last: number) {
  if (last <= 5) return Array.from({ length: last }, (_, index) => index + 1)
  const start = Math.max(1, Math.min(current - 1, last - 2))
  const end = Math.min(last, start + 2)
  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
}

function goTo(next: number) {
  page.value = Math.min(pageCount.value, Math.max(1, next))
}

async function load() {
  try {
    items.value = await employeesApi.list({ branchId: branchId.value || undefined })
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

watch([search, department, jobTitle, status, branchId, sortKey, sortDir], () => {
  page.value = 1
})

watch(pageCount, (count) => {
  if (page.value > count) page.value = count
})

onMounted(async () => {
  branches.value = await branchesApi.list()
  await load()
})
</script>

<template>
  <PageHeader :title="t('emp.headcount')" :subtitle="t('emp.employees')" :crumb="t('common.dashboard')">
    <RouterLink v-if="has(PERM.employeesCreate)" class="btn btn-dark" to="/employees/new">{{ t('emp.add') }}</RouterLink>
  </PageHeader>
  <article class="card">
    <DonutChart :slices="donut" :center-label="t('emp.employees')" />
  </article>
  <section class="card emp-directory">
    <div class="emp-directory__toolbar">
      <label class="emp-directory__search">
        <Search :size="16" />
        <input v-model="search" type="search" :placeholder="t('dash.searchEmployee')" />
      </label>
      <div class="emp-directory__filters">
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
        <select v-model="status">
          <option value="">{{ t('dash.allStatus') }}</option>
          <option value="active">{{ t('dash.active') }}</option>
          <option value="inactive">{{ t('dash.inactive') }}</option>
        </select>
      </div>
    </div>
    <div class="table-wrap">
      <table class="emp-table">
        <thead>
          <tr>
            <th>
              <button class="emp-table__sort" type="button" @click="toggleSort('name')">
                {{ t('dash.employeeName') }}
                <component :is="sortIcon('name')" :size="14" />
              </button>
            </th>
            <th>
              <button class="emp-table__sort" type="button" @click="toggleSort('id')">
                {{ t('emp.employeeId') }}
                <component :is="sortIcon('id')" :size="14" />
              </button>
            </th>
            <th>
              <button class="emp-table__sort" type="button" @click="toggleSort('department')">
                {{ t('dash.department') }}
                <component :is="sortIcon('department')" :size="14" />
              </button>
            </th>
            <th>
              <button class="emp-table__sort" type="button" @click="toggleSort('email')">
                {{ t('emp.email') }}
                <component :is="sortIcon('email')" :size="14" />
              </button>
            </th>
            <th>
              <button class="emp-table__sort" type="button" @click="toggleSort('status')">
                {{ t('emp.status') }}
                <component :is="sortIcon('status')" :size="14" />
              </button>
            </th>
            <th class="emp-table__actions-col"><span class="sr-only">{{ t('emp.actions') }}</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in paged" :key="item.id">
            <td>
              <RouterLink class="person" :to="`/employees/${item.id}`">
                <div class="avatar avatar-sm">
                  <img v-if="item.avatarUrl" :src="mediaUrl(item.avatarUrl)" alt="" />
                  <span v-else>{{ item.fullName.slice(0, 1) }}</span>
                </div>
                <div>
                  <strong>{{ item.fullName }}</strong>
                  <div class="muted">{{ item.jobTitle || labelOf(item.role) }}</div>
                </div>
              </RouterLink>
            </td>
            <td class="tabular">{{ employeeCode(item) }}</td>
            <td>{{ item.department || '—' }}</td>
            <td class="muted">{{ item.email }}</td>
            <td>
              <span class="badge" :class="item.isActive ? 'badge-success' : 'badge-warning'">
                {{ item.isActive ? t('dash.active') : t('dash.inactive') }}
              </span>
            </td>
            <td class="emp-table__actions-col">
              <ActionsMenu :label="t('emp.actions')">
                <RouterLink role="menuitem" :to="`/employees/${item.id}`">{{ t('emp.profile') }}</RouterLink>
                <RouterLink v-if="has(PERM.employeesUpdate)" role="menuitem" :to="`/employees/${item.id}/edit`">{{ t('emp.edit') }}</RouterLink>
                <RouterLink v-if="has(PERM.devicesManage)" role="menuitem" :to="`/employees/${item.id}/devices`">{{ t('emp.devices') }}</RouterLink>
                <RouterLink v-if="has(PERM.facesManage)" role="menuitem" :to="`/employees/${item.id}/face`">{{ t('emp.face') }}</RouterLink>
                <button v-if="has(PERM.employeesDelete)" class="is-danger" role="menuitem" type="button" @click="remove(item.id)">{{ t('emp.delete') }}</button>
              </ActionsMenu>
            </td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!paged.length" :title="t('dash.noEmployees')" :hint="t('emp.noEmployeesHint')" />
    </div>
    <footer v-if="total" class="emp-directory__footer">
      <p class="muted">{{ t('emp.showing', { start: rangeStart, end: rangeEnd, total }) }}</p>
      <div class="emp-pager">
        <button class="emp-pager__btn" type="button" :disabled="page <= 1" :aria-label="t('emp.prevPage')" @click="goTo(page - 1)">
          <ChevronLeft :size="16" :class="{ 'is-rtl-flip': isRtl }" />
        </button>
        <button
          v-for="item in visiblePages"
          :key="item"
          class="emp-pager__btn"
          :class="{ 'is-on': item === page }"
          type="button"
          @click="goTo(item)"
        >
          {{ item }}
        </button>
        <button class="emp-pager__btn" type="button" :disabled="page >= pageCount" :aria-label="t('emp.nextPage')" @click="goTo(page + 1)">
          <ChevronRight :size="16" :class="{ 'is-rtl-flip': isRtl }" />
        </button>
      </div>
    </footer>
  </section>
</template>
