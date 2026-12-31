<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { requestsApi } from '@/api/requests'
import type { EmployeeRequest } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { formatDate, formatDateTime } from '@/utils/dates'
import { messageOf } from '@/utils/errors'

const route = useRoute()
const toast = useToastStore()
const { t } = useI18n()
const { has } = usePermission()
const item = ref<EmployeeRequest | null>(null)
const review = reactive({ status: 'Approved', reply: '' })
const id = String(route.params.id)

async function load() {
  item.value = await requestsApi.get(id)
}

async function submit() {
  try {
    item.value = await requestsApi.review(id, review)
    toast.ok(t('req.reviewed'))
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function remove() {
  try {
    await requestsApi.remove(id)
    toast.ok(t('req.deleted'))
  } catch (err) {
    toast.error(messageOf(err))
  }
}

onMounted(async () => {
  try { await load() } catch (err) { toast.error(messageOf(err)) }
})
</script>

<template>
  <PageHeader :title="item?.title || t('req.detailTitle')" :crumb="t('common.requests')" />
  <div v-if="item" class="grid-2">
    <div class="card stack">
      <StatusBadge :value="item.status" />
      <div class="kv">
        <p><strong>{{ t('req.employee') }}</strong><span>{{ item.employeeName }}</span></p>
        <p><strong>{{ t('req.date') }}</strong><span>{{ formatDate(item.requestDate) }}</span></p>
        <p><strong>{{ t('req.created') }}</strong><span>{{ formatDateTime(item.createdAt) }}</span></p>
      </div>
      <p>{{ item.description }}</p>
      <p v-if="item.managerReply" class="alert alert-info">{{ t('req.managerReply', { reply: item.managerReply }) }}</p>
      <button v-if="item.status === 'Pending'" class="btn btn-danger" type="button" @click="remove">{{ t('req.delete') }}</button>
    </div>
    <form v-if="has(PERM.requestsReview)" class="card stack" @submit.prevent="submit">
      <h3>{{ t('req.review') }}</h3>
      <label>{{ t('req.decision') }}
        <select v-model="review.status">
          <option value="Approved">{{ t('req.approved') }}</option>
          <option value="Rejected">{{ t('req.rejected') }}</option>
          <option value="Replied">{{ t('req.replied') }}</option>
        </select>
      </label>
      <label>{{ t('req.reply') }} <textarea v-model="review.reply" :required="review.status === 'Replied'" /></label>
      <button class="btn btn-primary">{{ t('req.saveReview') }}</button>
    </form>
  </div>
</template>
