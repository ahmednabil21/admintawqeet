<script setup lang="ts">
import { rewardsApi } from '@/api/rewards'
import { useI18n } from '@/composables/useI18n'
import MoneyItemsView from './MoneyItemsView.vue'

const { t } = useI18n()
</script>

<template>
  <MoneyItemsView
    :title="t('nav.rewards')"
    :list="rewardsApi.list"
    :create="rewardsApi.create"
    :update="rewardsApi.update"
    :remove="rewardsApi.remove"
  />
</template>
