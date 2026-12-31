<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { custodiesApi } from '@/api/custodies'
import { employeesApi } from '@/api/employees'
import type { CustodyCondition, Employee, OfficeCustody } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { formatDate, formatDateTime, todayIso } from '@/utils/dates'
import { messageOf } from '@/utils/errors'
import { mediaUrl } from '@/utils/form'

const CONDITIONS: CustodyCondition[] = ['Good', 'NeedsMaintenance', 'Excellent', 'NotWorking']

const { has } = usePermission()
const toast = useToastStore()
const { t } = useI18n()
const items = ref<OfficeCustody[]>([])
const employees = ref<Employee[]>([])
const employeeId = ref('')
const editingId = ref<string | null>(null)
const showModal = ref(false)
const photo = ref<File | null>(null)
const currentPhoto = ref('')
const form = reactive({
  employeeId: '',
  name: '',
  purpose: '',
  quantity: 1,
  color: '',
  receivedAt: todayIso(),
  condition: 'Good' as CustodyCondition,
})

const canManage = computed(() => has(PERM.custodyManage))

function conditionLabel(value?: string | null) {
  if (value === 'NeedsMaintenance') return t('custody.needsMaintenance')
  if (value === 'Excellent') return t('custody.excellent')
  if (value === 'NotWorking') return t('custody.notWorking')
  return t('custody.good')
}

async function load() {
  items.value = await custodiesApi.list(employeeId.value || undefined)
}

function resetForm() {
  editingId.value = null
  photo.value = null
  currentPhoto.value = ''
  form.employeeId = employeeId.value
  form.name = ''
  form.purpose = ''
  form.quantity = 1
  form.color = ''
  form.receivedAt = todayIso()
  form.condition = 'Good'
}

function openCreate() {
  resetForm()
  showModal.value = true
}

function edit(item: OfficeCustody) {
  editingId.value = item.id
  photo.value = null
  currentPhoto.value = item.photoUrl || ''
  form.employeeId = item.employeeId
  form.name = item.name
  form.purpose = item.purpose
  form.quantity = item.quantity
  form.color = item.color
  form.receivedAt = item.receivedAt?.slice(0, 10) || todayIso()
  form.condition = (CONDITIONS.includes(item.condition as CustodyCondition) ? item.condition : 'Good') as CustodyCondition
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  resetForm()
}

async function save() {
  try {
    const payload = { ...form, photo: photo.value }
    if (editingId.value) await custodiesApi.update(editingId.value, payload)
    else await custodiesApi.create(payload)
    toast.ok(t('custody.saved'))
    closeModal()
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function remove(id: string) {
  if (!confirm(t('custody.deleteConfirm'))) return
  try {
    await custodiesApi.remove(id)
    toast.ok(t('custody.deleted'))
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

onMounted(async () => {
  try {
    employees.value = await employeesApi.list().catch(() => [] as Employee[])
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
})
</script>

<template>
  <PageHeader :title="t('custody.title')" :subtitle="t('custody.subtitle')" :crumb="t('common.employees')">
    <button v-if="canManage" class="btn btn-primary" type="button" @click="openCreate">{{ t('custody.add') }}</button>
  </PageHeader>

  <div class="card stack">
    <select v-model="employeeId" @change="load">
      <option value="">{{ t('custody.allEmployees') }}</option>
      <option v-for="item in employees" :key="item.id" :value="item.id">{{ item.fullName }}</option>
    </select>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>{{ t('custody.photo') }}</th>
            <th>{{ t('custody.name') }}</th>
            <th>{{ t('custody.employee') }}</th>
            <th>{{ t('custody.purpose') }}</th>
            <th>{{ t('custody.quantity') }}</th>
            <th>{{ t('custody.color') }}</th>
            <th>{{ t('custody.receivedAt') }}</th>
            <th>{{ t('custody.condition') }}</th>
            <th>{{ t('custody.createdAt') }}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id">
            <td>
              <a v-if="item.photoUrl" :href="mediaUrl(item.photoUrl)" target="_blank" rel="noreferrer">
                <img class="custody-thumb" :src="mediaUrl(item.photoUrl)" alt="" />
              </a>
              <span v-else class="muted">—</span>
            </td>
            <td>{{ item.name }}</td>
            <td>
              <RouterLink :to="`/employees/${item.employeeId}`">{{ item.employeeName }}</RouterLink>
            </td>
            <td>{{ item.purpose }}</td>
            <td>{{ item.quantity }}</td>
            <td>{{ item.color }}</td>
            <td>{{ formatDate(item.receivedAt) }}</td>
            <td>{{ conditionLabel(item.condition) }}</td>
            <td>{{ formatDateTime(item.createdAt) }}</td>
            <td class="row">
              <button v-if="canManage" class="btn btn-sm" type="button" @click="edit(item)">{{ t('common.edit') }}</button>
              <button v-if="canManage" class="btn btn-sm btn-danger" type="button" @click="remove(item.id)">{{ t('common.delete') }}</button>
            </td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!items.length" :title="t('custody.empty')" :hint="t('custody.emptyHint')" />
    </div>
  </div>

  <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
    <form class="modal modal-wide" @submit.prevent="save">
      <h3>{{ editingId ? t('custody.edit') : t('custody.new') }}</h3>
      <label>{{ t('custody.employee') }}
        <select v-model="form.employeeId" required>
          <option value="">{{ t('custody.selectEmployee') }}</option>
          <option v-for="item in employees" :key="item.id" :value="item.id">{{ item.fullName }}</option>
        </select>
      </label>
      <label>{{ t('custody.name') }} <input v-model="form.name" required /></label>
      <label>{{ t('custody.purpose') }} <input v-model="form.purpose" required /></label>
      <div class="grid-2">
        <label>{{ t('custody.quantity') }} <input v-model.number="form.quantity" type="number" min="1" required /></label>
        <label>{{ t('custody.color') }} <input v-model="form.color" required /></label>
      </div>
      <div class="grid-2">
        <label>{{ t('custody.receivedAt') }} <input v-model="form.receivedAt" type="date" required /></label>
        <label>{{ t('custody.condition') }}
          <select v-model="form.condition" required>
            <option v-for="value in CONDITIONS" :key="value" :value="value">{{ conditionLabel(value) }}</option>
          </select>
        </label>
      </div>
      <label>{{ t('custody.photo') }}
        <input type="file" accept="image/*" @change="photo = ($event.target as HTMLInputElement).files?.[0] || null" />
      </label>
      <a v-if="currentPhoto && !photo" class="btn btn-ghost" :href="mediaUrl(currentPhoto)" target="_blank" rel="noreferrer">{{ t('custody.openPhoto') }}</a>
      <div class="row">
        <button class="btn btn-primary">{{ t('common.save') }}</button>
        <button class="btn btn-ghost" type="button" @click="closeModal">{{ t('custody.cancel') }}</button>
      </div>
    </form>
  </div>
</template>
