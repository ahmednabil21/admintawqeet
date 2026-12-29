<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMediaQuery, onClickOutside } from '@vueuse/core'
import {
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Clock3,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Search,
  Settings,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from '@lucide/vue'
import LanguageToggle from '@/components/LanguageToggle.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useI18n } from '@/composables/useI18n'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'
import { labelOf } from '@/utils/labels'

const SIDEBAR_KEY = 'sidebar-collapsed'

const auth = useAuthStore()
const notifications = useNotificationsStore()
const router = useRouter()
const route = useRoute()
const { t, locale } = useI18n()
const isMobile = useMediaQuery('(max-width: 900px)')
const sidebarOpen = ref(false)
const sidebarCollapsed = ref(localStorage.getItem(SIDEBAR_KEY) === '1')
const menuOpen = ref(false)
const query = ref('')
const menuRef = ref<HTMLElement | null>(null)

onClickOutside(menuRef, () => {
  menuOpen.value = false
})

const companyGroups = computed(() => [
  {
    key: 'dashboard',
    title: t('nav.dashboard'),
    to: '/dashboard',
    icon: LayoutGrid,
    collapsible: false,
    links: [] as Array<{ to: string; label: string }>,
  },
  {
    key: 'employees',
    title: t('nav.employees'),
    to: '/employees',
    icon: Users,
    collapsible: true,
    links: [
      { to: '/employees', label: t('nav.directory') },
      { to: '/faces', label: t('nav.faceId') },
      { to: '/branches', label: t('nav.branches') },
      { to: '/shifts', label: t('nav.shifts') },
      { to: '/departments', label: t('nav.departments') },
    ],
  },
  {
    key: 'checklist',
    title: t('nav.checklist'),
    to: '/tasks',
    icon: ClipboardList,
    collapsible: true,
    links: [{ to: '/tasks', label: t('nav.tasks') }],
  },
  {
    key: 'timeoff',
    title: t('nav.timeOff'),
    to: '/leaves',
    icon: BriefcaseBusiness,
    collapsible: true,
    links: [
      { to: '/leaves', label: t('nav.leaveRequests') },
      { to: '/requests', label: t('nav.employeeRequests') },
    ],
  },
  {
    key: 'attendance',
    title: t('nav.attendance'),
    to: '/attendance',
    icon: Clock3,
    collapsible: true,
    links: [
      { to: '/attendance', label: t('nav.records') },
      { to: '/devices', label: t('nav.devicesPasskey') },
    ],
  },
  {
    key: 'payroll',
    title: t('nav.payroll'),
    to: '/payroll',
    icon: Wallet,
    collapsible: true,
    links: [
      { to: '/payroll', label: t('nav.payroll') },
      { to: '/payslip', label: t('nav.payslip') },
      { to: '/rewards', label: t('nav.rewards') },
      { to: '/deductions', label: t('nav.deductions') },
    ],
  },
  {
    key: 'performance',
    title: t('nav.performance'),
    to: '/performance',
    icon: TrendingUp,
    collapsible: true,
    links: [{ to: '/performance', label: t('nav.overview') }],
  },
  {
    key: 'recruitment',
    title: t('nav.recruitment'),
    to: '/recruitment',
    icon: UserPlus,
    collapsible: true,
    links: [{ to: '/recruitment', label: t('nav.openRoles') }],
  },
])

const superGroups = computed(() => [
  {
    key: 'companies',
    title: t('nav.companies'),
    to: '/super-admin/companies',
    icon: Building2,
    collapsible: false,
    links: [] as Array<{ to: string; label: string }>,
  },
])

const groups = computed(() => (auth.isSuperAdmin ? superGroups.value : companyGroups.value))
const openGroups = reactive<Record<string, boolean>>({})

function groupHasActive(group: { to: string; links: Array<{ to: string }> }) {
  const paths = [group.to, ...group.links.map((link) => link.to)]
  return paths.some((path) => route.path === path || route.path.startsWith(`${path}/`))
}

function isOpen(group: { key: string; collapsible: boolean; to: string; links: Array<{ to: string }> }) {
  if (!group.collapsible) return true
  if (openGroups[group.key] === undefined) return groupHasActive(group)
  return openGroups[group.key]
}

function toggleGroup(key: string) {
  const group = groups.value.find((item) => item.key === key)
  if (!group) return
  openGroups[key] = !isOpen(group)
}

function toggleSidebar() {
  if (isMobile.value) {
    sidebarOpen.value = !sidebarOpen.value
    return
  }
  sidebarCollapsed.value = !sidebarCollapsed.value
  localStorage.setItem(SIDEBAR_KEY, sidebarCollapsed.value ? '1' : '0')
}

function logout() {
  notifications.stopPolling()
  auth.logout()
  void router.push('/login')
}

function search() {
  const value = query.value.trim().toLowerCase()
  if (!value) return
  const map: Record<string, string> = {
    employee: '/employees',
    موظف: '/employees',
    attendance: '/attendance',
    حضور: '/attendance',
    leave: '/leaves',
    إجازة: '/leaves',
    اجازة: '/leaves',
    payroll: '/payroll',
    راتب: '/payroll',
    رواتب: '/payroll',
    task: '/tasks',
    checklist: '/tasks',
    مهمة: '/tasks',
    مهام: '/tasks',
    document: '/documents',
    مستند: '/documents',
    news: '/news',
    أخبار: '/news',
    report: '/report',
    تقرير: '/report',
    department: '/departments',
    قسم: '/departments',
    أقسام: '/departments',
    setting: '/settings',
    إعداد: '/settings',
    company: '/super-admin/companies',
    شركة: '/super-admin/companies',
  }
  const hit = Object.entries(map).find(([key]) => value.includes(key))
  void router.push(hit?.[1] || (auth.isSuperAdmin ? '/super-admin/companies' : '/employees'))
}

watch(() => route.fullPath, () => {
  sidebarOpen.value = false
  menuOpen.value = false
})

onMounted(() => {
  if (auth.isCompanyStaff) notifications.startPolling()
})
onUnmounted(() => notifications.stopPolling())
</script>

<template>
  <div class="layout" :class="{ 'is-sidebar-closed': sidebarCollapsed && !isMobile }" :key="locale">
    <div class="sidebar-backdrop" :class="{ open: sidebarOpen }" @click="sidebarOpen = false" />
    <aside class="sidebar" :class="{ open: sidebarOpen || !isMobile }">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M12 2.5 13.8 8H20l-5 3.6 1.9 5.9L12 14.8 7.1 17.5 9 11.6 4 8h6.2L12 2.5Z" fill="currentColor" />
          </svg>
        </div>
        <div class="brand-copy">
          <div class="brand-title">{{ t('brand.name') }}</div>
        </div>
        <button class="sidebar-toggle" type="button" :aria-label="t('nav.collapseSidebar')" @click="toggleSidebar">
          <ChevronDown :size="16" :style="{ transform: locale === 'ar' ? 'rotate(-90deg)' : 'rotate(90deg)' }" />
        </button>
      </div>
      <nav class="menu">
        <div v-for="group in groups" :key="group.key">
          <RouterLink
            v-if="!group.collapsible"
            :to="group.to"
            class="menu-item dashboard-link"
            :class="{ active: route.path === group.to || route.path.startsWith(`${group.to}/`) }"
          >
            <component :is="group.icon" :size="18" />
            <span>{{ group.title }}</span>
          </RouterLink>
          <template v-else>
            <button class="menu-item" type="button" :class="{ active: groupHasActive(group) && !isOpen(group) }" @click="toggleGroup(group.key)">
              <component :is="group.icon" :size="18" />
              <span>{{ group.title }}</span>
              <ChevronDown class="menu-chevron" :class="{ 'is-open': isOpen(group) }" :size="16" />
            </button>
            <div v-show="isOpen(group)" class="menu-children">
              <RouterLink v-for="link in group.links" :key="link.to" :to="link.to">{{ link.label }}</RouterLink>
            </div>
          </template>
        </div>
      </nav>
      <div class="sidebar-footer">
        <RouterLink class="menu-item" to="/help">
          <CircleHelp :size="18" />
          <span>{{ t('nav.help') }}</span>
          <span v-if="notifications.unread" class="help-badge">{{ notifications.unread }}</span>
        </RouterLink>
        <RouterLink class="menu-item" to="/settings">
          <Settings :size="18" />
          <span>{{ t('nav.settings') }}</span>
        </RouterLink>
        <LanguageToggle />
        <ThemeToggle />
      </div>
    </aside>
    <section class="main">
      <header class="topbar">
        <div class="topbar-start">
          <button
            v-if="sidebarCollapsed || isMobile"
            class="sidebar-open"
            :class="{ 'sidebar-toggle-mobile': isMobile }"
            type="button"
            :aria-label="t('nav.openSidebar')"
            @click="toggleSidebar"
          >
            <Menu :size="16" />
          </button>
          <label class="search-box">
            <Search :size="16" />
            <input v-model="query" :placeholder="t('nav.search')" @keyup.enter="search" />
            <kbd>⌘ F</kbd>
          </label>
        </div>
        <nav v-if="auth.isCompanyStaff" class="topbar-links">
          <RouterLink to="/documents">{{ t('nav.documents') }}</RouterLink>
          <RouterLink to="/news">{{ t('nav.news') }}</RouterLink>
          <RouterLink to="/payslip">{{ t('nav.payslip') }}</RouterLink>
          <RouterLink to="/report">{{ t('nav.report') }}</RouterLink>
        </nav>
        <div class="topbar-actions">
          <LanguageToggle />
          <RouterLink class="btn btn-ghost icon-btn" to="/notifications" :aria-label="t('nav.messages')">
            <Mail :size="16" />
          </RouterLink>
          <RouterLink class="bell btn btn-ghost icon-btn" to="/notifications" :aria-label="t('nav.notifications')">
            <MessageSquare :size="16" />
            <span v-if="notifications.unread" class="dot">{{ notifications.unread }}</span>
          </RouterLink>
          <div ref="menuRef" class="avatar-menu">
            <button class="user-chip" type="button" @click="menuOpen = !menuOpen">
              <div class="avatar">{{ auth.user?.fullName?.slice(0, 1) || 'T' }}</div>
              <ChevronDown :size="14" />
            </button>
            <div v-if="menuOpen" class="avatar-menu__panel">
              <div class="muted" style="padding: 6px 10px">{{ auth.user?.fullName }} · {{ labelOf(auth.role) }}</div>
              <RouterLink to="/profile">{{ t('nav.profile') }}</RouterLink>
              <RouterLink to="/settings">{{ t('nav.settings') }}</RouterLink>
              <button type="button" @click="logout"><LogOut :size="14" /> {{ t('nav.logout') }}</button>
            </div>
          </div>
        </div>
      </header>
      <div class="content">
        <RouterView v-slot="{ Component, route: viewRoute }">
          <Transition name="view" mode="out-in">
            <component :is="Component" :key="`${viewRoute.path}-${locale}`" />
          </Transition>
        </RouterView>
      </div>
    </section>
  </div>
</template>
