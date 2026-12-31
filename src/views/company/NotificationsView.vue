<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { notificationsApi } from '@/api/notifications'
import type { NotificationItem } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { useNotificationsStore } from '@/stores/notifications'
import { useToastStore } from '@/stores/toast'
import { formatDateTime } from '@/utils/dates'
import { messageOf } from '@/utils/errors'

const toast = useToastStore()
const store = useNotificationsStore()
const router = useRouter()
const { t } = useI18n()
const items = computed(() => store.items)

async function load() {
  await store.loadItems()
  await store.refresh()
}

function routeFor(item: NotificationItem) {
  switch (item.type) {
    case 'Leave': return '/leaves'
    case 'Advance': return '/advances'
    case 'Expense': return '/expenses'
    case 'Task': return '/tasks'
    case 'Payroll': return '/payroll'
    case 'Reward': return '/rewards'
    case 'Deduction': return '/deductions'
    case 'Request': return item.referenceId ? `/requests/${item.referenceId}` : '/requests'
    case 'SurpriseCheck': return '/attendance'
    default: return '/notifications'
  }
}

async function open(item: NotificationItem) {
  try {
    await notificationsApi.get(item.id)
    if (!item.isRead) await notificationsApi.markRead(item.id)
    await load()
    await router.push(routeFor(item))
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function run(action: () => Promise<unknown>) {
  try {
    await action()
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
  <PageHeader :title="t('note.title')" :crumb="t('common.setting')">
    <button class="btn" type="button" @click="run(() => notificationsApi.markAllRead())">{{ t('note.markAll') }}</button>
    <button class="btn btn-danger" type="button" @click="run(() => notificationsApi.clear())">{{ t('note.clearAll') }}</button>
  </PageHeader>
  <div class="card stack">
    <article
      v-for="item in items"
      :key="item.id"
      class="note-item"
      :class="{ unread: !item.isRead }"
    >
      <div class="grow">
        <strong>{{ item.title }}</strong>
        <p class="muted">{{ item.body }}</p>
        <small class="muted">{{ formatDateTime(item.createdAt) }}</small>
      </div>
      <button class="btn btn-sm" type="button" @click="open(item)">{{ t('note.open') }}</button>
      <button class="btn btn-sm btn-danger" type="button" @click="run(() => notificationsApi.remove(item.id))">{{ t('note.delete') }}</button>
    </article>
    <EmptyState v-if="!items.length" :title="t('note.empty')" :hint="t('note.emptyHint')" />
  </div>
</template>
