<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { branchesApi } from '@/api/branches'
import type { Branch } from '@/api/types'
import BranchMap from '@/components/BranchMap.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { messageOf } from '@/utils/errors'

const { has } = usePermission()
const toast = useToastStore()
const { t } = useI18n()
const items = ref<Branch[]>([])
const editingId = ref<string | null>(null)
const showModal = ref(false)
const error = ref('')
const form = reactive({ name: '', latitude: 33.3152, longitude: 44.3661, radiusMeters: 100 })

async function load() {
  try {
    error.value = ''
    items.value = await branchesApi.list()
  } catch (err) {
    error.value = messageOf(err)
  }
}

function resetForm() {
  editingId.value = null
  form.name = ''
  form.latitude = 33.3152
  form.longitude = 44.3661
  form.radiusMeters = 100
}

function openCreate() {
  resetForm()
  showModal.value = true
}

function edit(item: Branch) {
  editingId.value = item.id
  form.name = item.name
  form.latitude = item.latitude
  form.longitude = item.longitude
  form.radiusMeters = item.radiusMeters
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  resetForm()
}

async function save() {
  try {
    if (editingId.value) await branchesApi.update(editingId.value, form)
    else await branchesApi.create(form)
    toast.ok(t('branch.saved'))
    closeModal()
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function remove(id: string) {
  if (!confirm(t('branch.deleteConfirm'))) return
  try {
    await branchesApi.remove(id)
    toast.ok(t('branch.deleted'))
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

onMounted(load)
</script>

<template>
  <PageHeader :title="t('branch.title')" :subtitle="t('branch.subtitle')" :crumb="t('common.employees')">
    <button v-if="has(PERM.branchesManage)" class="btn btn-primary" type="button" @click="openCreate">{{ t('branch.add') }}</button>
  </PageHeader>
  <p v-if="error" class="alert">{{ error }}</p>
  <div class="card table-wrap">
    <table>
      <thead><tr><th>{{ t('branch.branch') }}</th><th>{{ t('branch.radiusCol') }}</th><th>{{ t('branch.employees') }}</th><th></th></tr></thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td>{{ item.name }}</td>
          <td>{{ item.radiusMeters }} m</td>
          <td>{{ item.employeesCount }}</td>
          <td class="row">
            <button v-if="has(PERM.branchesManage)" class="btn btn-sm" type="button" @click="edit(item)">{{ t('common.edit') }}</button>
            <button v-if="has(PERM.branchesDelete)" class="btn btn-sm btn-danger" type="button" @click="remove(item.id)">{{ t('branch.delete') }}</button>
          </td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!items.length" :title="t('branch.empty')" :hint="t('branch.emptyHint')" />
  </div>

  <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
    <form class="modal modal-wide" @submit.prevent="save">
      <h3>{{ editingId ? t('branch.edit') : t('branch.new') }}</h3>
      <label>{{ t('branch.name') }} <input v-model="form.name" required /></label>
      <div class="grid-2">
        <label>{{ t('branch.latitude') }} <input v-model.number="form.latitude" type="number" step="any" required /></label>
        <label>{{ t('branch.longitude') }} <input v-model.number="form.longitude" type="number" step="any" required /></label>
      </div>
      <label>{{ t('branch.radius') }} <input v-model.number="form.radiusMeters" type="number" min="10" max="5000" required /></label>
      <BranchMap :latitude="form.latitude" :longitude="form.longitude" :radius-meters="form.radiusMeters" @pick="form.latitude = $event.latitude; form.longitude = $event.longitude" />
      <div class="row">
        <button class="btn btn-primary">{{ t('branch.save') }}</button>
        <button class="btn btn-ghost" type="button" @click="closeModal">{{ t('branch.cancel') }}</button>
      </div>
    </form>
  </div>
</template>
