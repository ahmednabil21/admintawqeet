<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import type { MessageKey } from '@/i18n/messages'

const route = useRoute()
const { t } = useI18n()

const pages: Record<string, { title: MessageKey; crumb: MessageKey; hint: MessageKey }> = {
  documents: {
    title: 'kit.documents',
    crumb: 'kit.dashboard',
    hint: 'kit.documentsHint',
  },
  news: {
    title: 'kit.news',
    crumb: 'kit.dashboard',
    hint: 'kit.newsHint',
  },
  performance: {
    title: 'kit.performance',
    crumb: 'kit.dashboard',
    hint: 'kit.performanceHint',
  },
  recruitment: {
    title: 'kit.recruitment',
    crumb: 'kit.dashboard',
    hint: 'kit.recruitmentHint',
  },
  help: {
    title: 'kit.help',
    crumb: 'kit.setting',
    hint: 'kit.helpHint',
  },
}

const page = computed(() => pages[String(route.meta.kit || '')] || pages.help)
</script>

<template>
  <PageHeader :title="t(page.title)" :crumb="t(page.crumb)" :subtitle="t(page.title)" />
  <div class="card">
    <EmptyState :title="t(page.title)" :hint="t(page.hint)" />
  </div>
</template>
