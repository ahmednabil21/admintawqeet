<script setup lang="ts">
import type { Employee } from '@/api/types'
import { useI18n } from '@/composables/useI18n'
import { employeeBranches } from '@/utils/branches'

const props = defineProps<{ employee: Pick<Employee, 'branchId' | 'branchName' | 'branchIds' | 'branches'> }>()
const { t } = useI18n()
</script>

<template>
  <span v-if="employeeBranches(props.employee).length" class="branch-tags">
    <span
      v-for="item in employeeBranches(props.employee)"
      :key="item.id"
      class="badge"
      :class="item.isPrimary ? 'badge-info' : 'badge-muted'"
    >
      {{ item.name }}<template v-if="item.isPrimary"> · {{ t('emp.primaryBranch') }}</template>
    </span>
  </span>
  <span v-else>—</span>
</template>
