<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { permissionsApi } from '@/api/permissions'
import type { PermissionDto } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { messageOf } from '@/utils/errors'

const toast = useToastStore()
const { t, locale } = useI18n()
const { has } = usePermission()
const items = ref<PermissionDto[]>([])
const editingId = ref<string | null>(null)
const editingSystem = ref(false)
const showModal = ref(false)
const form = reactive({ code: '', nameAr: '', nameEn: '', group: '', description: '' })

const grouped = computed(() => {
  const map = new Map<string, PermissionDto[]>()
  for (const item of items.value) {
    const key = item.group || t('perm.ungrouped')
    const list = map.get(key) || []
    list.push(item)
    map.set(key, list)
  }
  return [...map.entries()]
})

function displayName(item: PermissionDto) {
  return locale.value === 'ar' ? item.nameAr : item.nameEn
}

async function load() {
  items.value = await permissionsApi.list()
}

function openCreate() {
  editingId.value = null
  editingSystem.value = false
  form.code = ''
  form.nameAr = ''
  form.nameEn = ''
  form.group = ''
  form.description = ''
  showModal.value = true
}

function edit(item: PermissionDto) {
  editingId.value = item.id
  editingSystem.value = item.isSystem
  form.code = item.code
  form.nameAr = item.nameAr
  form.nameEn = item.nameEn
  form.group = item.group
  form.description = item.description || ''
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingId.value = null
  editingSystem.value = false
}

async function save() {
  try {
    const payload = {
      nameAr: form.nameAr,
      nameEn: form.nameEn,
      group: form.group,
      description: form.description || undefined,
    }
    if (editingId.value) {
      await permissionsApi.update(editingId.value, {
        ...payload,
        code: editingSystem.value ? undefined : form.code,
      })
    } else {
      await permissionsApi.create({ ...payload, code: form.code })
    }
    toast.ok(t('perm.saved'))
    closeModal()
    await load()
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function remove(item: PermissionDto) {
  if (item.isSystem) return
  if (!confirm(t('perm.deleteConfirm'))) return
  try {
    await permissionsApi.remove(item.id)
    toast.ok(t('perm.deleted'))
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
  <PageHeader :title="t('perm.title')" :subtitle="t('perm.subtitle')" :crumb="t('nav.settings')">
    <button v-if="has(PERM.permissionsManage)" class="btn btn-primary" type="button" @click="openCreate">{{ t('perm.add') }}</button>
  </PageHeader>

  <div class="card stack">
    <section v-for="[group, rows] in grouped" :key="group" class="stack">
      <h3>{{ group }}</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{{ t('perm.code') }}</th>
              <th>{{ t('perm.name') }}</th>
              <th>{{ t('perm.description') }}</th>
              <th>{{ t('perm.type') }}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in rows" :key="item.id">
              <td>{{ item.code }}</td>
              <td>{{ displayName(item) }}</td>
              <td>{{ item.description || '—' }}</td>
              <td>
                <span class="badge" :class="item.isSystem ? 'badge-info' : 'badge-muted'">
                  {{ item.isSystem ? t('perm.system') : t('perm.custom') }}
                </span>
              </td>
              <td class="row">
                <button v-if="has(PERM.permissionsManage)" class="btn btn-sm" type="button" @click="edit(item)">{{ t('common.edit') }}</button>
                <button
                  v-if="has(PERM.permissionsManage) && !item.isSystem"
                  class="btn btn-sm btn-danger"
                  type="button"
                  @click="remove(item)"
                >{{ t('common.delete') }}</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <EmptyState v-if="!items.length" :title="t('perm.empty')" :hint="t('perm.emptyHint')" />
  </div>

  <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
    <form class="modal" @submit.prevent="save">
      <h3>{{ editingId ? t('perm.edit') : t('perm.new') }}</h3>
      <label>{{ t('perm.code') }}
        <input v-model="form.code" required maxlength="80" :disabled="Boolean(editingId) && editingSystem" />
      </label>
      <label>{{ t('perm.nameAr') }} <input v-model="form.nameAr" required /></label>
      <label>{{ t('perm.nameEn') }} <input v-model="form.nameEn" required /></label>
      <label>{{ t('perm.group') }} <input v-model="form.group" required /></label>
      <label>{{ t('perm.description') }} <input v-model="form.description" /></label>
      <p v-if="editingSystem" class="muted">{{ t('perm.systemHint') }}</p>
      <div class="row">
        <button class="btn btn-primary">{{ t('common.save') }}</button>
        <button class="btn btn-ghost" type="button" @click="closeModal">{{ t('perm.cancel') }}</button>
      </div>
    </form>
  </div>
</template>
