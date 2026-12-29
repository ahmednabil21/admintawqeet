<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { requestsApi } from '@/api/requests'
import type { EmployeeRequest } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { useToastStore } from '@/stores/toast'
import { formatDate } from '@/utils/dates'
import { messageOf } from '@/utils/errors'

const toast = useToastStore()
const { t } = useI18n()
const items = ref<EmployeeRequest[]>([])
const form = reactive({ title: '', description: '', requestDate: '' })

async function load() {
  items.value = await requestsApi.list()
}

async function create() {
  try {
    await requestsApi.create(form)
    toast.ok(t('req.sent'))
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
  <PageHeader :title="t('req.title')" :subtitle="t('req.subtitle')" :crumb="t('nav.timeOff')" />
  <form class="card stack" @submit.prevent="create">
    <h3>{{ t('req.new') }}</h3>
    <div class="grid-3">
      <label>{{ t('req.requestTitle') }} <input v-model="form.title" required /></label>
      <label>{{ t('req.date') }} <input v-model="form.requestDate" type="date" required /></label>
      <label>{{ t('req.description') }} <input v-model="form.description" /></label>
    </div>
    <button class="btn btn-primary">{{ t('req.send') }}</button>
  </form>
  <div class="card table-wrap">
    <table>
      <thead><tr><th>{{ t('req.request') }}</th><th>{{ t('req.employee') }}</th><th>{{ t('req.date') }}</th><th>{{ t('req.status') }}</th><th></th></tr></thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td>{{ item.title }}</td>
          <td>
            <RouterLink v-if="item.employeeId" :to="`/employees/${item.employeeId}`">{{ item.employeeName }}</RouterLink>
            <span v-else>{{ item.employeeName }}</span>
          </td>
          <td>{{ formatDate(item.requestDate) }}</td>
          <td><StatusBadge :value="item.status" /></td>
          <td><RouterLink class="btn btn-sm btn-ghost" :to="`/requests/${item.id}`">{{ t('req.details') }}</RouterLink></td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!items.length" :title="t('req.empty')" />
  </div>
</template>
