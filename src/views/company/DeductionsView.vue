<script setup lang="ts">
import { deductionsApi } from '@/api/deductions'
import { useI18n } from '@/composables/useI18n'
import MoneyItemsView from './MoneyItemsView.vue'

const { t } = useI18n()
</script>

<template>
  <MoneyItemsView
    :title="t('nav.deductions')"
    :list="deductionsApi.list"
    :create="deductionsApi.create"
    :update="deductionsApi.update"
    :remove="deductionsApi.remove"
  />
</template>
