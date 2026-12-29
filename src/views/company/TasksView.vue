<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { employeesApi } from '@/api/employees'
import { tasksApi } from '@/api/tasks'
import type { Employee, TaskItem, TaskStatusOption } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { useToastStore } from '@/stores/toast'
import { formatDateTime } from '@/utils/dates'
import { messageOf } from '@/utils/errors'

const toast = useToastStore()
const { t } = useI18n()
const items = ref<TaskItem[]>([])
const employees = ref<Employee[]>([])
const statuses = ref<TaskStatusOption[]>([])
const loading = ref(false)
const syncing = ref(false)
const showCreate = ref(false)
const search = ref('')
const employeeId = ref('')
const status = ref('')
const priority = ref('')
const form = reactive({ employeeId: '', title: '', description: '', priority: 'medium', dueDate: '' })

const unlinkedCount = computed(() => employees.value.filter((item) => !item.clickUpUserId).length)

const fallbackStatuses = computed(() => {
  if (statuses.value.length) return statuses.value.map((item) => item.name)
  return ['to do', 'in progress', 'complete']
})

function assigneeName(item: TaskItem) {
  return item.assignee?.name || item.assignedToName || '—'
}

function assigneeId(item: TaskItem) {
  return item.assignee?.employeeId || item.assignedTo || ''
}

function isUnlinked(item: TaskItem) {
  const id = assigneeId(item)
  if (!id) return !item.assignee?.clickUpUserId
  const employee = employees.value.find((entry) => entry.id === id)
  return !employee?.clickUpUserId && !item.assignee?.clickUpUserId
}

async function load() {
  loading.value = true
  try {
    items.value = await tasksApi.list({
      employeeId: employeeId.value || undefined,
      status: status.value || undefined,
      priority: priority.value || undefined,
      search: search.value || undefined,
    })
  } catch (err) {
    items.value = []
    toast.error(messageOf(err))
  } finally {
    loading.value = false
  }
}

async function sync() {
  syncing.value = true
  try {
    const result = await tasksApi.sync()
    items.value = result.tasks
    employees.value = await employeesApi.list()
    toast.ok(t('task.synced', { linked: result.linkedEmployees, count: result.taskCount }))
  } catch (err) {
    toast.error(messageOf(err))
  } finally {
    syncing.value = false
  }
}

async function create() {
  try {
    await tasksApi.create({
      employeeId: form.employeeId,
      title: form.title,
      description: form.description || undefined,
      priority: form.priority,
      dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
    })
    toast.ok(t('task.created'))
    showCreate.value = false
    form.title = ''
    form.description = ''
    form.dueDate = ''
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function setStatus(id: string, next: string) {
  try {
    await tasksApi.updateStatus(id, next)
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

watch([employeeId, status, priority], () => {
  void load()
})

let searchTimer: number | undefined
watch(search, () => {
  window.clearTimeout(searchTimer)
  searchTimer = window.setTimeout(() => {
    void load()
  }, 250)
})

onMounted(async () => {
  try {
    employees.value = await employeesApi.list()
    statuses.value = await tasksApi.statuses().catch(() => [] as TaskStatusOption[])
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
})
</script>

<template>
  <PageHeader :title="t('task.title')" :subtitle="t('task.subtitle')" :crumb="t('common.dashboard')">
    <button class="btn btn-ghost" type="button" :disabled="syncing" @click="sync">{{ t('task.sync') }}</button>
    <button class="btn btn-primary" type="button" @click="showCreate = true">{{ t('task.new') }}</button>
  </PageHeader>

  <div v-if="unlinkedCount" class="alert alert-info">
    {{ t('task.unlinkedBanner', { count: unlinkedCount }) }}
    <span class="badge badge-warning">{{ t('task.notLinked') }}</span>
  </div>

  <div class="card toolbar">
    <input v-model="search" :placeholder="t('task.search')" />
    <select v-model="employeeId">
      <option value="">{{ t('task.allEmployees') }}</option>
      <option v-for="item in employees" :key="item.id" :value="item.id">
        {{ item.fullName }}{{ item.clickUpUserId ? '' : ` — ${t('task.notLinked')}` }}
      </option>
    </select>
    <select v-model="status">
      <option value="">{{ t('task.allStatuses') }}</option>
      <option v-for="item in fallbackStatuses" :key="item" :value="item">{{ item }}</option>
    </select>
    <select v-model="priority">
      <option value="">{{ t('task.allPriorities') }}</option>
      <option value="low">{{ t('task.low') }}</option>
      <option value="medium">{{ t('task.medium') }}</option>
      <option value="high">{{ t('task.high') }}</option>
      <option value="urgent">{{ t('task.urgent') }}</option>
    </select>
    <button class="btn" type="button" :disabled="loading" @click="load">{{ t('task.refresh') }}</button>
  </div>

  <div class="card table-wrap">
    <table>
      <thead>
        <tr>
          <th>{{ t('task.task') }}</th>
          <th>{{ t('task.assignee') }}</th>
          <th>{{ t('task.priority') }}</th>
          <th>{{ t('task.status') }}</th>
          <th>{{ t('task.due') }}</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td>
            <strong>{{ item.title }}</strong>
            <div v-if="item.description" class="muted">{{ item.description }}</div>
          </td>
          <td>
            <RouterLink v-if="assigneeId(item)" :to="`/employees/${assigneeId(item)}`">{{ assigneeName(item) }}</RouterLink>
            <span v-else>{{ assigneeName(item) }}</span>
            <div v-if="isUnlinked(item)" class="badge badge-warning">{{ t('task.notLinked') }}</div>
          </td>
          <td><StatusBadge :value="item.priority" /></td>
          <td><StatusBadge :value="item.status" /></td>
          <td>{{ formatDateTime(item.dueDate) }}</td>
          <td class="row">
            <select :value="item.status" @change="setStatus(item.id, ($event.target as HTMLSelectElement).value)">
              <option v-for="option in fallbackStatuses" :key="option" :value="option">{{ option }}</option>
              <option v-if="item.status && !fallbackStatuses.includes(item.status)" :value="item.status">{{ item.status }}</option>
            </select>
            <a
              v-if="item.clickUpUrl"
              class="btn btn-sm btn-ghost"
              :href="item.clickUpUrl"
              target="_blank"
              rel="noreferrer"
            >{{ t('task.openClickUp') }}</a>
          </td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!loading && !items.length" :title="t('task.empty')" />
  </div>

  <div v-if="showCreate" class="modal-backdrop" @click.self="showCreate = false">
    <form class="modal" @submit.prevent="create">
      <h3>{{ t('task.new') }}</h3>
      <label>{{ t('task.taskTitle') }} <input v-model="form.title" required /></label>
      <label>{{ t('task.description') }} <textarea v-model="form.description" rows="3" /></label>
      <label>{{ t('task.employee') }}
        <select v-model="form.employeeId" required>
          <option value="">{{ t('task.selectEmployee') }}</option>
          <option v-for="item in employees" :key="item.id" :value="item.id">
            {{ item.fullName }}{{ item.clickUpUserId ? '' : ` — ${t('task.notLinked')}` }}
          </option>
        </select>
      </label>
      <label>{{ t('task.priority') }}
        <select v-model="form.priority">
          <option value="low">{{ t('task.low') }}</option>
          <option value="medium">{{ t('task.medium') }}</option>
          <option value="high">{{ t('task.high') }}</option>
          <option value="urgent">{{ t('task.urgent') }}</option>
        </select>
      </label>
      <label>{{ t('task.dueDate') }} <input v-model="form.dueDate" type="datetime-local" /></label>
      <div class="row">
        <button class="btn btn-primary">{{ t('task.add') }}</button>
        <button class="btn btn-ghost" type="button" @click="showCreate = false">{{ t('task.cancel') }}</button>
      </div>
    </form>
  </div>
</template>
