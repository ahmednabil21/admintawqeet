<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { superAdminApi } from '@/api/superAdmin'
import type { CompanySubscription } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { formatDateTime } from '@/utils/dates'
import { labelOf } from '@/utils/labels'
import { messageOf } from '@/utils/errors'

const { t } = useI18n()
const items = ref<CompanySubscription[]>([])
const status = ref('')
const error = ref('')

async function load() {
  error.value = ''
  try {
    items.value = await superAdminApi.companies(status.value || undefined)
  } catch (err) {
    error.value = messageOf(err)
  }
}

onMounted(load)
</script>

<template>
  <PageHeader :title="t('co.title')" :subtitle="t('co.subtitle')" :crumb="t('common.dashboard')" />
  <div class="card stack">
    <div class="toolbar">
      <select v-model="status" @change="load">
        <option value="">{{ t('co.allStatuses') }}</option>
        <option value="Pending">{{ labelOf('Pending') }}</option>
        <option value="Approved">{{ labelOf('Approved') }}</option>
        <option value="Rejected">{{ labelOf('Rejected') }}</option>
        <option value="Suspended">{{ labelOf('Suspended') }}</option>
      </select>
      <button class="btn" type="button" @click="load">{{ t('co.refresh') }}</button>
    </div>
    <p v-if="error" class="alert">{{ error }}</p>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>{{ t('co.company') }}</th>
            <th>{{ t('co.owner') }}</th>
            <th>{{ t('co.status') }}</th>
            <th>{{ t('co.subscription') }}</th>
            <th>{{ t('co.requested') }}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id">
            <td>{{ item.name }}</td>
            <td>{{ item.ownerName }}<div class="muted">{{ item.ownerEmail }}</div></td>
            <td><StatusBadge :value="item.approvalStatus" /></td>
            <td>{{ item.subscriptionEndDate || '—' }}</td>
            <td>{{ formatDateTime(item.createdAt) }}</td>
            <td><RouterLink class="btn btn-sm btn-ghost" :to="`/super-admin/companies/${item.id}`">{{ t('co.details') }}</RouterLink></td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!items.length" :title="t('co.empty')" />
    </div>
  </div>
</template>
