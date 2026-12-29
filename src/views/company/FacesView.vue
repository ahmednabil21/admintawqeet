<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { employeesApi } from '@/api/employees'
import { facesApi } from '@/api/faces'
import type { Employee, FaceStatus } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { messageOf } from '@/utils/errors'
import { useToastStore } from '@/stores/toast'

const toast = useToastStore()
const { t } = useI18n()
const rows = ref<Array<Employee & { face?: FaceStatus }>>([])

onMounted(async () => {
  try {
    const employees = await employeesApi.list()
    rows.value = await Promise.all(
      employees.map(async (employee) => {
        try {
          const face = await facesApi.employeeStatus(employee.id)
          return { ...employee, face }
        } catch {
          return employee
        }
      }),
    )
  } catch (err) {
    toast.error(messageOf(err))
  }
})
</script>

<template>
  <PageHeader :title="t('face.title')" :subtitle="t('face.subtitle')" :crumb="t('common.employees')" />
  <div class="card table-wrap">
    <table>
      <thead><tr><th>{{ t('face.employee') }}</th><th>{{ t('face.status') }}</th><th>{{ t('face.templates') }}</th><th></th></tr></thead>
      <tbody>
        <tr v-for="item in rows" :key="item.id">
          <td><RouterLink :to="`/employees/${item.id}`">{{ item.fullName }}</RouterLink></td>
          <td>
            <span class="badge" :class="item.face?.isEnrolled ? 'badge-success' : 'badge-muted'">
              {{ item.face?.isEnrolled ? t('face.enrolled') : t('face.notEnrolled') }}
            </span>
          </td>
          <td>{{ item.face?.activeTemplates ?? '—' }}</td>
          <td class="row">
            <RouterLink class="btn btn-sm btn-ghost" :to="`/employees/${item.id}`">{{ t('emp.profile') }}</RouterLink>
            <RouterLink class="btn btn-sm btn-ghost" :to="`/employees/${item.id}/face`">{{ t('face.manage') }}</RouterLink>
          </td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!rows.length" :title="t('dash.noEmployees')" />
  </div>
</template>
