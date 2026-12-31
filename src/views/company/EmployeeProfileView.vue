<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { attendanceApi } from '@/api/attendance'
import { custodiesApi } from '@/api/custodies'
import { devicesApi } from '@/api/devices'
import { employeesApi } from '@/api/employees'
import { facesApi } from '@/api/faces'
import { leavesApi } from '@/api/leaves'
import { payrollApi } from '@/api/payroll'
import { walletApi } from '@/api/wallet'
import type { AttendanceRecord, Device, Employee, EmployeeAttachment, EmployeeWallet, FaceStatus, LeaveItem, OfficeCustody, PayrollItem } from '@/api/types'
import BranchTags from '@/components/BranchTags.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { formatDate, formatDateTime, formatTime } from '@/utils/dates'
import { labelOf } from '@/utils/labels'
import { messageOf } from '@/utils/errors'
import { mediaUrl } from '@/utils/form'

const route = useRoute()
const toast = useToastStore()
const { t } = useI18n()
const { has } = usePermission()
const tab = ref<'overview' | 'attendance' | 'timeoff' | 'payroll' | 'devices' | 'custody'>('overview')
const loading = ref(true)
const employee = ref<Employee | null>(null)
const attendance = ref<AttendanceRecord[]>([])
const leaves = ref<LeaveItem[]>([])
const payroll = ref<PayrollItem[]>([])
const wallet = ref<EmployeeWallet | null>(null)
const devices = ref<Device[]>([])
const face = ref<FaceStatus | null>(null)
const custodies = ref<OfficeCustody[]>([])
const canViewCustody = () => has(PERM.custodyView) || has(PERM.custodyManage)

const id = computed(() => String(route.params.id || ''))
const employeeCode = computed(() => employee.value?.id.slice(0, 8).toUpperCase() || '—')
const activeDevices = computed(() => devices.value.filter((item) => item.isActive).length)
const attachments = computed(() => employee.value?.attachments || [])

function attachmentLabel(type: string) {
  if (type === 'NationalIdOrPassport') return t('emp.nationalIdOrPassport')
  if (type === 'ResidenceId') return t('emp.residenceId')
  if (type === 'EmploymentContract') return t('emp.employmentContract')
  return t('emp.otherAttachments')
}

function attachmentItems(): EmployeeAttachment[] {
  return attachments.value
}

const tabs = computed(() => [
  { id: 'overview' as const, label: t('profile.overview') },
  { id: 'attendance' as const, label: t('profile.attendance') },
  { id: 'timeoff' as const, label: t('profile.timeOff') },
  { id: 'payroll' as const, label: t('profile.payroll') },
  { id: 'devices' as const, label: t('profile.devices') },
  ...(canViewCustody() ? [{ id: 'custody' as const, label: t('profile.custody') }] : []),
])

function custodyCondition(value?: string | null) {
  if (value === 'NeedsMaintenance') return t('custody.needsMaintenance')
  if (value === 'Excellent') return t('custody.excellent')
  if (value === 'NotWorking') return t('custody.notWorking')
  return t('custody.good')
}

async function load() {
  loading.value = true
  try {
    employee.value = await employeesApi.get(id.value)
    const now = new Date()
    const [history, leaveItems, payrollItems, deviceItems, faceStatus, walletItem, custodyItems] = await Promise.all([
      attendanceApi.history({ employeeId: id.value }).catch(() => [] as AttendanceRecord[]),
      leavesApi.list().catch(() => [] as LeaveItem[]),
      payrollApi.list({ month: now.getMonth() + 1, year: now.getFullYear() }).catch(() => [] as PayrollItem[]),
      devicesApi.byEmployee(id.value).catch(() => [] as Device[]),
      facesApi.employeeStatus(id.value).catch(() => null),
      walletApi.byEmployee(id.value).catch(() => null),
      canViewCustody() ? custodiesApi.list(id.value).catch(() => [] as OfficeCustody[]) : Promise.resolve([] as OfficeCustody[]),
    ])
    attendance.value = history
    leaves.value = leaveItems.filter((item) => item.employeeId === id.value)
    payroll.value = payrollItems.filter((item) => item.employeeId === id.value)
    devices.value = deviceItems
    face.value = faceStatus
    wallet.value = walletItem
    custodies.value = custodyItems
  } catch (err) {
    employee.value = null
    toast.error(messageOf(err))
  } finally {
    loading.value = false
  }
}

onMounted(load)
watch(id, load)
</script>

<template>
  <PageHeader :title="employee?.fullName || t('profile.title')" :subtitle="t('profile.title')" :crumb="t('common.employees')">
    <RouterLink class="btn btn-ghost" to="/employees">{{ t('profile.back') }}</RouterLink>
    <RouterLink v-if="employee && has(PERM.employeesUpdate)" class="btn btn-primary" :to="`/employees/${employee.id}/edit`">{{ t('profile.edit') }}</RouterLink>
  </PageHeader>

  <div v-if="loading" class="kpi-grid">
    <div v-for="n in 4" :key="n" class="skeleton" />
  </div>

  <EmptyState v-else-if="!employee" :title="t('profile.notFound')" />

  <template v-else>
    <article class="card profile-hero">
      <div class="avatar profile-avatar">
        <img v-if="employee.avatarUrl" :src="mediaUrl(employee.avatarUrl)" alt="" />
        <span v-else>{{ employee.fullName.slice(0, 1) }}</span>
      </div>
      <div class="profile-hero__copy">
        <div class="row">
          <h1>{{ employee.fullName }}</h1>
          <span class="badge" :class="employee.isActive ? 'badge-success' : 'badge-warning'">
            {{ employee.isActive ? t('emp.active') : t('emp.inactive') }}
          </span>
        </div>
        <p class="muted">{{ employee.jobTitle || t('emp.employee') }} · {{ employee.department || '—' }}</p>
        <div class="profile-meta">
          <span>{{ t('profile.employeeId') }} {{ employeeCode }}</span>
          <span>{{ employee.email }}</span>
          <span>{{ employee.phone }}</span>
          <BranchTags :employee="employee" />
        </div>
      </div>
      <div class="profile-hero__actions">
        <RouterLink v-if="has(PERM.facesManage)" class="btn btn-ghost" :to="`/employees/${employee.id}/face`">{{ t('profile.manageFace') }}</RouterLink>
        <RouterLink v-if="has(PERM.devicesManage)" class="btn btn-ghost" :to="`/employees/${employee.id}/devices`">{{ t('profile.manageDevices') }}</RouterLink>
      </div>
    </article>

    <div class="kpi-grid">
      <article class="kpi-tile">
        <div class="kpi-tile__value numeral">{{ employee.leaveBalanceDays }}</div>
        <div class="kpi-tile__label">{{ t('profile.leaveBalance') }}</div>
      </article>
      <article class="kpi-tile">
        <div class="kpi-tile__value numeral">{{ employee.baseSalary }}</div>
        <div class="kpi-tile__label">{{ t('profile.salary') }}</div>
      </article>
      <article class="kpi-tile">
        <div class="kpi-tile__value numeral">{{ attendance.length }}</div>
        <div class="kpi-tile__label">{{ t('profile.attendance') }}</div>
      </article>
      <article class="kpi-tile">
        <div class="kpi-tile__value numeral">{{ activeDevices }}</div>
        <div class="kpi-tile__label">{{ t('profile.activeDevices') }}</div>
      </article>
    </div>

    <div class="profile-tabs" role="tablist">
      <button
        v-for="item in tabs"
        :key="item.id"
        type="button"
        role="tab"
        :class="{ 'is-on': tab === item.id }"
        @click="tab = item.id"
      >
        {{ item.label }}
      </button>
    </div>

    <div v-if="tab === 'overview'" class="grid-2">
      <article class="card stack">
        <h3>{{ t('profile.personal') }}</h3>
        <div class="kv">
          <p><strong>{{ t('profile.phone') }}</strong><span>{{ employee.phone }}</span></p>
          <p><strong>{{ t('profile.email') }}</strong><span>{{ employee.email }}</span></p>
          <p><strong>{{ t('profile.dateOfBirth') }}</strong><span>{{ formatDate(employee.dateOfBirth) }}</span></p>
          <p><strong>{{ t('profile.country') }}</strong><span>{{ employee.countryName || employee.countryCode || '—' }}</span></p>
          <p><strong>{{ t('profile.province') }}</strong><span>{{ employee.province || '—' }}</span></p>
        </div>
      </article>
      <article class="card stack">
        <h3>{{ t('profile.job') }}</h3>
        <div class="kv">
          <p><strong>{{ t('profile.role') }}</strong><span>{{ labelOf(employee.role) }}</span></p>
          <p><strong>{{ t('profile.jobTitle') }}</strong><span>{{ employee.jobTitle || '—' }}</span></p>
          <p><strong>{{ t('profile.department') }}</strong><span>{{ employee.department || '—' }}</span></p>
          <p><strong>{{ t('profile.branch') }}</strong><BranchTags :employee="employee" /></p>
          <p><strong>{{ t('profile.shift') }}</strong><span>{{ employee.shiftName || '—' }}</span></p>
          <p><strong>{{ t('profile.manager') }}</strong><span>{{ employee.managerName || '—' }}</span></p>
          <p><strong>{{ t('profile.hireDate') }}</strong><span>{{ formatDate(employee.hireDate) }}</span></p>
          <p>
            <strong>{{ t('emp.clickUpUserId') }}</strong>
            <span>
              {{ employee.clickUpUserId || t('task.notLinked') }}
              <span v-if="!employee.clickUpUserId" class="badge badge-warning">{{ t('task.notLinked') }}</span>
            </span>
          </p>
        </div>
      </article>
      <article class="card stack">
        <h3>{{ t('profile.identity') }}</h3>
        <div class="kv">
          <p>
            <strong>{{ t('profile.face') }}</strong>
            <span>{{ face?.isEnrolled ? t('profile.enrolled') : t('profile.notEnrolled') }}</span>
          </p>
          <p><strong>{{ t('profile.activeDevices') }}</strong><span>{{ activeDevices }}</span></p>
          <p><strong>{{ t('profile.salary') }}</strong><span>{{ employee.baseSalary }}</span></p>
          <p><strong>{{ t('profile.leaveBalance') }}</strong><span>{{ t('profile.leaveDays', { value: employee.leaveBalanceDays }) }}</span></p>
        </div>
      </article>
      <article class="card stack">
        <h3>{{ t('profile.attachments') }}</h3>
        <div v-if="attachmentItems().length" class="attachment-list">
          <div v-for="item in attachmentItems()" :key="item.id" class="attachment-item">
            <div class="attachment-item__meta">
              <strong>{{ attachmentLabel(item.type) }}</strong>
              <span>{{ item.fileName }}</span>
            </div>
            <a class="btn btn-ghost" :href="mediaUrl(item.fileUrl)" target="_blank" rel="noreferrer">{{ t('emp.openFile') }}</a>
          </div>
        </div>
        <p v-else class="muted">{{ t('emp.noAttachments') }}</p>
      </article>
      <article v-if="canViewCustody()" class="card stack">
        <div class="row">
          <h3>{{ t('profile.custody') }}</h3>
          <RouterLink class="btn btn-ghost btn-sm" to="/custodies">{{ t('custody.openPage') }}</RouterLink>
        </div>
        <div v-if="custodies.length" class="attachment-list">
          <div v-for="item in custodies" :key="item.id" class="attachment-item">
            <div class="attachment-item__meta">
              <strong>{{ item.name }}</strong>
              <span>{{ item.purpose }} · {{ custodyCondition(item.condition) }} · {{ formatDate(item.receivedAt) }}</span>
            </div>
            <a v-if="item.photoUrl" class="btn btn-ghost" :href="mediaUrl(item.photoUrl)" target="_blank" rel="noreferrer">{{ t('custody.openPhoto') }}</a>
          </div>
        </div>
        <p v-else class="muted">{{ t('profile.noCustody') }}</p>
      </article>
    </div>

    <div v-else-if="tab === 'attendance'" class="card table-wrap">
      <table>
        <thead>
          <tr>
            <th>{{ t('att.date') }}</th>
            <th>{{ t('att.branch') }}</th>
            <th>{{ t('att.checkIn') }}</th>
            <th>{{ t('att.checkOut') }}</th>
            <th>{{ t('att.status') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in attendance" :key="item.id">
            <td>
              <RouterLink :to="`/attendance/${item.id}`">{{ formatDate(item.date) }}</RouterLink>
            </td>
            <td>{{ item.branchName || '—' }}</td>
            <td>{{ formatTime(item.checkInAt) }}</td>
            <td>{{ formatTime(item.checkOutAt) }}</td>
            <td><StatusBadge :value="item.status" /></td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!attendance.length" :title="t('profile.noAttendance')" />
    </div>

    <div v-else-if="tab === 'timeoff'" class="card table-wrap">
      <table>
        <thead>
          <tr>
            <th>{{ t('leave.type') }}</th>
            <th>{{ t('leave.period') }}</th>
            <th>{{ t('leave.status') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in leaves" :key="item.id">
            <td><StatusBadge :value="item.type" /></td>
            <td>{{ formatDate(item.startDate) }} - {{ formatDate(item.endDate) }}</td>
            <td><StatusBadge :value="item.status" /></td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!leaves.length" :title="t('profile.noLeaves')" />
    </div>

    <div v-else-if="tab === 'payroll'" class="card table-wrap">
      <div v-if="wallet" class="kpi-grid" style="margin-bottom: 16px">
        <article class="kpi-tile">
          <div class="kpi-tile__value numeral">{{ wallet.salaryBalance }}</div>
          <div class="kpi-tile__label">{{ t('profile.salaryWallet') }}</div>
        </article>
        <article class="kpi-tile">
          <div class="kpi-tile__value numeral">{{ wallet.personalBalance }}</div>
          <div class="kpi-tile__label">{{ t('profile.personalWallet') }}</div>
        </article>
        <article class="kpi-tile">
          <div class="kpi-tile__value numeral">{{ wallet.personalCardNumber }}</div>
          <div class="kpi-tile__label">{{ t('profile.personalCardNumber') }}</div>
        </article>
      </div>
      <EmptyState v-else :title="t('profile.noWallet')" />
      <table>
        <thead>
          <tr>
            <th>{{ t('pay.date') }}</th>
            <th>{{ t('pay.netSalary') }}</th>
            <th>{{ t('pay.status') }}</th>
            <th>{{ t('pay.paidAt') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in payroll" :key="item.id">
            <td>{{ item.month }}/{{ item.year }}</td>
            <td>{{ item.netSalary }}</td>
            <td><StatusBadge :value="item.status" /></td>
            <td>{{ formatDateTime(item.paidAt) }}</td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!payroll.length" :title="t('profile.noPayroll')" />
    </div>

    <div v-else-if="tab === 'custody'" class="card table-wrap">
      <table>
        <thead>
          <tr>
            <th>{{ t('custody.name') }}</th>
            <th>{{ t('custody.purpose') }}</th>
            <th>{{ t('custody.quantity') }}</th>
            <th>{{ t('custody.color') }}</th>
            <th>{{ t('custody.receivedAt') }}</th>
            <th>{{ t('custody.condition') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in custodies" :key="item.id">
            <td>{{ item.name }}</td>
            <td>{{ item.purpose }}</td>
            <td>{{ item.quantity }}</td>
            <td>{{ item.color }}</td>
            <td>{{ formatDate(item.receivedAt) }}</td>
            <td>{{ custodyCondition(item.condition) }}</td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!custodies.length" :title="t('profile.noCustody')" />
    </div>

    <div v-else class="card table-wrap">
      <table>
        <thead>
          <tr>
            <th>{{ t('dev.platform') }}</th>
            <th>{{ t('dev.tableDevice') }}</th>
            <th>{{ t('dev.tableStatus') }}</th>
            <th>{{ t('dev.lastUsed') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in devices" :key="item.id">
            <td>{{ labelOf(item.platform) }}</td>
            <td>{{ item.deviceModel || item.deviceInstallationId }}</td>
            <td>
              <span class="badge" :class="item.isActive ? 'badge-success' : 'badge-muted'">
                {{ item.isActive ? t('dev.active') : t('dev.inactive') }}
              </span>
            </td>
            <td>{{ formatDateTime(item.lastUsedDate) }}</td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!devices.length" :title="t('profile.noDevices')" />
    </div>
  </template>
</template>
