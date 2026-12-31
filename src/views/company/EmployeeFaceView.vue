<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { facesApi } from '@/api/faces'
import type { FaceStatus } from '@/api/types'
import FaceCapture from '@/components/FaceCapture.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { formatDateTime } from '@/utils/dates'
import { messageOf } from '@/utils/errors'

const route = useRoute()
const { has } = usePermission()
const toast = useToastStore()
const { t } = useI18n()
const status = ref<FaceStatus | null>(null)
const employeeId = String(route.params.id)

async function load() {
  status.value = await facesApi.employeeStatus(employeeId)
}

async function onCaptured(files: File[]) {
  try {
    if (status.value?.isEnrolled) status.value = await facesApi.reenrollEmployee(employeeId, files)
    else status.value = await facesApi.enrollEmployee(employeeId, files)
    toast.ok(t('face.saved'))
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function remove() {
  if (!confirm(t('face.deleteConfirm'))) return
  try {
    await facesApi.deleteEmployee(employeeId)
    toast.ok(t('face.deleted'))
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
  <PageHeader :title="t('face.pageTitle', { name: status?.employeeName || t('emp.employee') })" :subtitle="t('face.pageSubtitle')" :crumb="t('common.employees')" />
  <div class="grid-2">
    <div class="card stack">
      <div class="kv">
        <p><strong>{{ t('face.status') }}</strong><span>{{ status?.isEnrolled ? t('face.enrolled') : t('face.notEnrolled') }}</span></p>
        <p><strong>{{ t('face.activeTemplates') }}</strong><span>{{ status?.activeTemplates ?? 0 }}</span></p>
        <p><strong>{{ t('face.lastEnrollment') }}</strong><span>{{ formatDateTime(status?.lastEnrolledAt) }}</span></p>
        <p><strong>{{ t('face.averageQuality') }}</strong><span>{{ status?.averageQualityScore ?? '—' }}</span></p>
      </div>
      <RouterLink class="btn btn-ghost" :to="`/employees/${employeeId}`">{{ t('emp.profile') }}</RouterLink>
      <button v-if="has(PERM.facesDelete) && status?.isEnrolled" class="btn btn-danger" type="button" @click="remove">{{ t('face.deleteTemplates') }}</button>
    </div>
    <div class="card">
      <FaceCapture @captured="onCaptured" />
    </div>
  </div>
</template>
