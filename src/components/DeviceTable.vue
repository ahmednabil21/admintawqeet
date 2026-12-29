<script setup lang="ts">
import type { Device } from '@/api/types'
import EmptyState from '@/components/EmptyState.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { formatDateTime } from '@/utils/dates'
import { labelOf } from '@/utils/labels'

defineProps<{ items: Device[] }>()
const emit = defineEmits<{
  revoke: [device: Device]
  disable: [device: Device]
}>()
const { t } = useI18n()
</script>

<template>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>{{ t('dev.tablePlatform') }}</th>
          <th>{{ t('dev.authMethod') }}</th>
          <th>{{ t('dev.tableDevice') }}</th>
          <th>{{ t('dev.tableStatus') }}</th>
          <th>{{ t('dev.trust') }}</th>
          <th>{{ t('dev.lastUsed') }}</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td>{{ labelOf(item.platform) }}</td>
          <td><StatusBadge :value="item.authMethod" /></td>
          <td>
            {{ item.deviceModel || item.deviceInstallationId }}
            <div class="muted">{{ item.credentialId || item.deviceInstallationId }}</div>
          </td>
          <td>
            <span class="badge" :class="item.isActive ? 'badge-success' : 'badge-muted'">
              {{ item.isActive ? t('dev.active') : t('dev.inactive') }}
            </span>
            <div class="muted">{{ labelOf(item.attestationStatus) }}</div>
          </td>
          <td>{{ item.isTrusted ? t('dev.trusted') : t('dev.untrusted') }}</td>
          <td>{{ formatDateTime(item.lastUsedDate) }}</td>
          <td class="row">
            <button v-if="item.isActive" class="btn btn-sm" type="button" @click="emit('revoke', item)">{{ t('dev.tableRevoke') }}</button>
            <button v-if="item.isActive" class="btn btn-sm btn-danger" type="button" @click="emit('disable', item)">{{ t('dev.tableDisable') }}</button>
          </td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-if="!items.length" :title="t('dev.none')" />
  </div>
</template>
