<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { departmentsApi } from '@/api/departments'
import type { Department } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { messageOf } from '@/utils/errors'

const { has } = usePermission()
const toast = useToastStore()
const { t } = useI18n()
const items = ref<Department[]>([])
const editingId = ref<string | null>(null)
const showModal = ref(false)
const form = reactive({ name: '' })

async function load() {
  items.value = await departmentsApi.list()
}

function openCreate() {
  editingId.value = null
  form.name = ''
  showModal.value = true
}

function edit(item: Department) {
  editingId.value = item.id
  form.name = item.name
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingId.value = null
  form.name = ''
}

async function save() {
  try {
    if (editingId.value) await departmentsApi.update(editingId.value, { name: form.name })
    else await departmentsApi.create({ name: form.name })
    toast.ok(t('dept.saved'))
    closeModal()
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function remove(id: string) {
  if (!confirm(t('dept.deleteConfirm'))) return
  try {
    await departmentsApi.remove(id)
    toast.ok(t('dept.deleted'))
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
  <PageHeader :title="t('dept.title')" :subtitle="t('dept.subtitle')" :crumb="t('common.employees')">
    <button v-if="has(PERM.departmentsManage)" class="btn btn-primary" type="button" @click="openCreate">{{ t('dept.add') }}</button>
  </PageHeader>

  <div class="card stack">
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>{{ t('dept.name') }}</th>
            <th>{{ t('dept.manager') }}</th>
            <th>{{ t('dept.employees') }}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id">
            <td>{{ item.name }}</td>
            <td>{{ item.managerName || '—' }}</td>
            <td>{{ item.employeesCount }}</td>
            <td class="row">
              <button v-if="has(PERM.departmentsManage)" class="btn btn-sm" type="button" @click="edit(item)">{{ t('common.edit') }}</button>
              <button v-if="has(PERM.departmentsManage)" class="btn btn-sm btn-danger" type="button" @click="remove(item.id)">{{ t('dept.delete') }}</button>
            </td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!items.length" :title="t('dept.empty')" />
    </div>
  </div>

  <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
    <form class="modal" @submit.prevent="save">
      <h3>{{ editingId ? t('dept.edit') : t('dept.new') }}</h3>
      <label>{{ t('dept.name') }} <input v-model="form.name" required maxlength="100" /></label>
      <div class="row">
        <button class="btn btn-primary">{{ t('dept.save') }}</button>
        <button class="btn btn-ghost" type="button" @click="closeModal">{{ t('dept.cancel') }}</button>
      </div>
    </form>
  </div>
</template>
