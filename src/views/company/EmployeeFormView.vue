<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { branchesApi } from '@/api/branches'
import { departmentsApi } from '@/api/departments'
import { employeesApi } from '@/api/employees'
import { lookupsApi } from '@/api/lookups'
import { permissionsApi } from '@/api/permissions'
import { shiftsApi } from '@/api/shifts'
import type { Branch, Country, Department, Employee, EmployeeAttachment, PermissionDto, Shift } from '@/api/types'
import { mediaUrl } from '@/utils/form'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { PERM, ROLE_DEFAULT_CODES, usePermission } from '@/composables/usePermission'
import { useToastStore } from '@/stores/toast'
import { todayIso } from '@/utils/dates'
import { labelOf } from '@/utils/labels'
import { messageOf } from '@/utils/errors'

const route = useRoute()
const router = useRouter()
const toast = useToastStore()
const { t, locale } = useI18n()
const { has } = usePermission()
const canAssignPermissions = computed(() => has(PERM.permissionsAssign) && has(PERM.permissionsView))
const isNew = computed(() => route.path.endsWith('/new'))
const id = computed(() => String(route.params.id || ''))
const branches = ref<Branch[]>([])
const shifts = ref<Shift[]>([])
const departments = ref<Department[]>([])
const employees = ref<Employee[]>([])
const countries = ref<Country[]>([])
const provinces = ref<string[]>([])
const photo = ref<File | null>(null)
const nationalIdOrPassport = ref<File | null>(null)
const residenceId = ref<File | null>(null)
const employmentContract = ref<File | null>(null)
const otherAttachments = ref<File[]>([])
const attachments = ref<EmployeeAttachment[]>([])
const attachmentAccept = '.pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,image/*'
const step = ref(0)
const stepError = ref('')
const hydrating = ref(false)

const steps = computed(() => [
  { key: 'personal', label: t('emp.stepPersonal') },
  { key: 'job', label: t('emp.stepJob') },
  { key: 'documents', label: t('emp.stepDocuments') },
  { key: 'review', label: t('emp.stepReview') },
])

function filesOf(type: string) {
  return attachments.value.filter((item) => item.type === type)
}

function pickFile(event: Event) {
  return (event.target as HTMLInputElement).files?.[0] || null
}

function pickFiles(event: Event) {
  return Array.from((event.target as HTMLInputElement).files || [])
}

async function removeAttachment(attachmentId: string) {
  if (!confirm(t('emp.deleteAttachmentConfirm'))) return
  try {
    await employeesApi.removeAttachment(id.value, attachmentId)
    attachments.value = attachments.value.filter((item) => item.id !== attachmentId)
    toast.ok(t('emp.attachmentDeleted'))
  } catch (err) {
    toast.error(messageOf(err))
  }
}
const extraBranchIds = ref<string[]>([])
const permissionCatalog = ref<PermissionDto[]>([])
const selectedPermissionIds = ref<string[]>([])
const permissionsTouched = ref(false)
const employeeUserId = ref('')
const form = reactive({
  fullName: '',
  phone: '',
  email: '',
  password: '',
  role: 'Employee',
  branchId: '',
  shiftId: '',
  managerId: '',
  departmentId: '',
  department: '',
  jobTitle: '',
  baseSalary: 0,
  leaveBalanceDays: 21,
  dateOfBirth: todayIso(),
  hireDate: todayIso(),
  countryCode: 'IQ',
  province: '',
  clickUpUserId: '',
})

const branchName = computed(() => branches.value.find((item) => item.id === form.branchId)?.name || '—')
const extraBranchOptions = computed(() => branches.value.filter((item) => item.id !== form.branchId))
const extraBranchNames = computed(() => extraBranchIds.value
  .map((id) => branches.value.find((item) => item.id === id)?.name)
  .filter(Boolean)
  .join(' · ') || '—')
const shiftName = computed(() => shifts.value.find((item) => item.id === form.shiftId)?.name || '—')
const managerName = computed(() => employees.value.find((item) => item.id === form.managerId)?.fullName || t('emp.none'))
const departmentName = computed(() => departments.value.find((item) => item.id === form.departmentId)?.name || form.department || '—')
const countryName = computed(() => countries.value.find((item) => item.code === form.countryCode)?.name || form.countryCode)
const groupedPermissions = computed(() => {
  const map = new Map<string, PermissionDto[]>()
  for (const item of permissionCatalog.value) {
    const key = item.group || t('perm.ungrouped')
    const list = map.get(key) || []
    list.push(item)
    map.set(key, list)
  }
  return [...map.entries()]
})
const selectedPermissionNames = computed(() => selectedPermissionIds.value
  .map((id) => permissionCatalog.value.find((item) => item.id === id))
  .filter((item): item is PermissionDto => Boolean(item))
  .map((item) => permissionLabel(item))
  .join(' · ') || '—')

function permissionLabel(item: PermissionDto) {
  return locale.value === 'ar' ? item.nameAr : item.nameEn
}

function defaultIdsForRole(role: string) {
  const codes = new Set((ROLE_DEFAULT_CODES[role] || []).map((code) => code.toLowerCase()))
  return permissionCatalog.value.filter((item) => codes.has(item.code.toLowerCase())).map((item) => item.id)
}

function applyRolePermissionDefaults() {
  if (hydrating.value || permissionsTouched.value || !isNew.value) return
  selectedPermissionIds.value = defaultIdsForRole(form.role)
}

function personalValid() {
  if (!form.fullName.trim() || !form.phone.trim() || !form.email.trim() || !form.dateOfBirth || !form.countryCode) return false
  if (isNew.value && !form.password.trim()) return false
  if (form.countryCode === 'IQ' && !form.province) return false
  return true
}

function jobValid() {
  if (form.role === 'Manager' && !form.departmentId) return false
  return Boolean(form.branchId && form.shiftId && form.hireDate && Number(form.baseSalary) >= 0)
}

function validateStep(index: number) {
  if (index === 0) return personalValid()
  if (index === 1) return jobValid()
  return true
}

function goTo(index: number) {
  if (index === step.value) return
  if (index > step.value) {
    for (let i = step.value; i < index; i += 1) {
      if (!validateStep(i)) {
        step.value = i
        stepError.value = t('emp.stepRequired')
        return
      }
    }
  }
  stepError.value = ''
  step.value = index
}

function next() {
  if (!validateStep(step.value)) {
    stepError.value = t('emp.stepRequired')
    return
  }
  stepError.value = ''
  step.value = Math.min(step.value + 1, steps.value.length - 1)
}

function back() {
  stepError.value = ''
  step.value = Math.max(step.value - 1, 0)
}

async function loadLookups() {
  branches.value = await branchesApi.list()
  employees.value = await employeesApi.list()
  departments.value = await departmentsApi.list()
  countries.value = await lookupsApi.countries()
  if (canAssignPermissions.value) {
    try {
      permissionCatalog.value = await permissionsApi.list()
    } catch {
      permissionCatalog.value = []
    }
  }
  await loadProvinces()
  await loadShifts()
}

function applyDepartmentManager() {
  const department = departments.value.find((item) => item.id === form.departmentId)
  form.department = department?.name || form.department
  if (hydrating.value) return
  if (form.role !== 'Manager' && department?.managerId && department.managerId !== id.value) {
    form.managerId = department.managerId
  }
}

async function loadShifts() {
  shifts.value = form.branchId ? await shiftsApi.list(form.branchId) : []
  if (form.shiftId && shifts.value.length && !shifts.value.some((item) => item.id === form.shiftId)) {
    form.shiftId = ''
  }
}

function assignedBranchIds() {
  return [...new Set([form.branchId, ...extraBranchIds.value].filter(Boolean))]
}

async function loadProvinces() {
  provinces.value = form.countryCode ? await lookupsApi.provinces(form.countryCode) : []
}

watch(() => form.branchId, async (next, prev) => {
  extraBranchIds.value = extraBranchIds.value.filter((id) => id !== next)
  if (!hydrating.value && prev && prev !== next && !extraBranchIds.value.includes(prev)) {
    extraBranchIds.value = [...extraBranchIds.value, prev]
  }
  await loadShifts()
})
watch(() => form.countryCode, loadProvinces)
watch(() => form.departmentId, applyDepartmentManager)
watch(() => form.role, applyDepartmentManager)
watch(() => form.role, applyRolePermissionDefaults)
watch(selectedPermissionIds, () => {
  if (!hydrating.value) permissionsTouched.value = true
})

onMounted(async () => {
  try {
    hydrating.value = true
    await loadLookups()
    if (!isNew.value) {
      const employee = await employeesApi.get(id.value)
      Object.assign(form, {
        fullName: employee.fullName,
        phone: employee.phone,
        email: employee.email,
        role: employee.role,
        branchId: employee.branchId || '',
        shiftId: employee.shiftId || '',
        managerId: employee.managerId || '',
        departmentId: employee.departmentId || '',
        department: employee.department || '',
        jobTitle: employee.jobTitle || '',
        baseSalary: employee.baseSalary,
        leaveBalanceDays: employee.leaveBalanceDays,
        dateOfBirth: employee.dateOfBirth || todayIso(),
        hireDate: employee.hireDate || todayIso(),
        countryCode: employee.countryCode || 'IQ',
        province: employee.province || '',
        clickUpUserId: employee.clickUpUserId || '',
      })
      attachments.value = employee.attachments || []
      employeeUserId.value = employee.userId
      selectedPermissionIds.value = [...(employee.permissionIds || [])]
      extraBranchIds.value = (employee.branchIds?.length
        ? employee.branchIds
        : employee.branches?.map((item) => item.id) || []
      ).filter((branchId) => branchId && branchId !== (employee.branchId || ''))
      await loadShifts()
      await loadProvinces()
      applyDepartmentManager()
    } else {
      selectedPermissionIds.value = defaultIdsForRole(form.role)
    }
  } catch (err) {
    toast.error(messageOf(err))
  } finally {
    hydrating.value = false
  }
})

async function save() {
  if (!personalValid() || !jobValid()) {
    step.value = personalValid() ? 1 : 0
    stepError.value = t('emp.stepRequired')
    return
  }
  try {
    const payload = {
      ...form,
      managerId: form.managerId || undefined,
      departmentId: form.departmentId || undefined,
      department: form.department || undefined,
      branchIds: assignedBranchIds(),
      photo: photo.value,
      nationalIdOrPassport: nationalIdOrPassport.value,
      residenceId: residenceId.value,
      employmentContract: employmentContract.value,
      otherAttachments: otherAttachments.value,
      ...(canAssignPermissions.value && (!isNew.value || permissionsTouched.value)
        ? { permissionIds: selectedPermissionIds.value }
        : {}),
    }
    if (isNew.value) {
      const created = await employeesApi.create(payload)
      if (created?.id && form.clickUpUserId.trim()) {
        await employeesApi.linkClickUp(created.id, form.clickUpUserId)
      }
      if (canAssignPermissions.value && permissionsTouched.value && created?.userId) {
        await permissionsApi.assign(created.userId, { permissionIds: selectedPermissionIds.value })
      }
      toast.ok(t('emp.saved'))
      await router.push(created?.id ? `/employees/${created.id}` : '/employees')
      return
    }
    await employeesApi.update(id.value, payload)
    if (canAssignPermissions.value && employeeUserId.value) {
      await permissionsApi.assign(employeeUserId.value, { permissionIds: selectedPermissionIds.value })
    }
    await employeesApi.linkClickUp(id.value, form.clickUpUserId)
    toast.ok(t('emp.saved'))
    await router.push(`/employees/${id.value}`)
  } catch (err) {
    toast.error(messageOf(err))
  }
}
</script>

<template>
  <PageHeader
    :title="isNew ? t('emp.new') : t('emp.editTitle')"
    :crumb="t('common.employees')"
  />
  <form class="card stack" novalidate @submit.prevent="step === 3 ? save() : next()">
    <p class="muted">{{ t('emp.stepOf', { current: step + 1, total: steps.length }) }}</p>
    <div class="wizard-steps">
      <button
        v-for="(item, index) in steps"
        :key="item.key"
        class="wizard-step"
        :class="{ 'is-current': step === index, 'is-done': step > index }"
        type="button"
        :disabled="index > step && !validateStep(step)"
        @click="goTo(index)"
      >
        <span class="wizard-step__index">{{ index + 1 }}</span>
        <span>{{ item.label }}</span>
      </button>
    </div>

    <p v-if="stepError" class="alert">{{ stepError }}</p>

    <div v-show="step === 0" class="grid-3">
      <label>{{ t('emp.name') }} <input v-model="form.fullName" required /></label>
      <label>{{ t('emp.phone') }} <input v-model="form.phone" required /></label>
      <label>{{ t('emp.email') }} <input v-model="form.email" type="text" inputmode="email" autocomplete="email" required /></label>
      <label>{{ t('emp.password') }} <input v-model="form.password" type="password" :required="isNew" /></label>
      <label>{{ t('emp.dateOfBirth') }} <input v-model="form.dateOfBirth" type="date" required /></label>
      <label>{{ t('emp.country') }}
        <select v-model="form.countryCode" required>
          <option v-for="item in countries" :key="item.code" :value="item.code">{{ item.name }}</option>
        </select>
      </label>
      <label v-if="form.countryCode === 'IQ'">{{ t('emp.province') }}
        <select v-model="form.province" required>
          <option value="">{{ t('emp.selectProvince') }}</option>
          <option v-for="item in provinces" :key="item" :value="item">{{ item }}</option>
        </select>
      </label>
      <label>{{ t('emp.photo') }} <input type="file" accept="image/*" @change="photo = ($event.target as HTMLInputElement).files?.[0] || null" /></label>
    </div>

    <div v-show="step === 1" class="grid-3">
      <label>{{ t('emp.role') }}
        <select v-model="form.role">
          <option value="Employee">{{ t('emp.employee') }}</option>
          <option value="Manager">{{ t('emp.manager') }}</option>
          <option value="Admin">{{ t('emp.companyAdmin') }}</option>
        </select>
      </label>
      <label>{{ t('emp.lineManager') }}
        <select v-model="form.managerId">
          <option value="">{{ t('emp.none') }}</option>
          <option v-for="item in employees" :key="item.id" :value="item.id">{{ item.fullName }}</option>
        </select>
      </label>
      <label>{{ t('emp.branch') }}
        <select v-model="form.branchId" required>
          <option value="">{{ t('emp.selectBranch') }}</option>
          <option v-for="item in branches" :key="item.id" :value="item.id">{{ item.name }}</option>
        </select>
      </label>
      <div class="span-all field">
        <span>{{ t('emp.extraBranches') }}</span>
        <span class="muted">{{ t('emp.extraBranchesHint') }}</span>
        <div class="check-list">
          <label v-for="item in extraBranchOptions" :key="item.id" class="check-item">
            <input v-model="extraBranchIds" type="checkbox" :value="item.id" />
            {{ item.name }}
          </label>
        </div>
      </div>
      <label>{{ t('emp.shift') }}
        <select v-model="form.shiftId" required>
          <option value="">{{ t('emp.selectShift') }}</option>
          <option v-for="item in shifts" :key="item.id" :value="item.id">{{ item.name }}</option>
        </select>
      </label>
      <label>{{ form.role === 'Manager' ? t('emp.managedDepartment') : t('emp.department') }}
        <select v-model="form.departmentId" :required="form.role === 'Manager'">
          <option value="">{{ t('emp.selectDepartment') }}</option>
          <option v-for="item in departments" :key="item.id" :value="item.id">
            {{ item.name }}{{ item.managerName ? ` — ${item.managerName}` : '' }}
          </option>
        </select>
      </label>
      <label>{{ t('emp.jobTitle') }} <input v-model="form.jobTitle" /></label>
      <label>{{ t('emp.hireDate') }} <input v-model="form.hireDate" type="date" required /></label>
      <label>{{ t('emp.salary') }} <input v-model.number="form.baseSalary" type="number" min="0" required /></label>
      <label>{{ t('emp.leaveBalance') }} <input v-model.number="form.leaveBalanceDays" type="number" /></label>
      <label>{{ t('emp.clickUpUserId') }} <input v-model="form.clickUpUserId" :placeholder="t('emp.clickUpUserIdHint')" /></label>
      <div v-if="canAssignPermissions && permissionCatalog.length" class="span-all field">
        <span>{{ t('emp.permissions') }}</span>
        <span class="muted">{{ t('emp.permissionsHint') }}</span>
        <div v-for="[group, rows] in groupedPermissions" :key="group" class="stack">
          <strong>{{ group }}</strong>
          <div class="check-list">
            <label v-for="item in rows" :key="item.id" class="check-item">
              <input v-model="selectedPermissionIds" type="checkbox" :value="item.id" />
              {{ permissionLabel(item) }}
              <span class="muted">{{ item.code }}</span>
            </label>
          </div>
        </div>
      </div>
    </div>

    <section v-show="step === 2" class="attachment-fields">
      <h3>{{ t('emp.attachments') }}</h3>
      <label>{{ t('emp.nationalIdOrPassport') }}
        <input type="file" :accept="attachmentAccept" @change="nationalIdOrPassport = pickFile($event)" />
        <div v-for="item in filesOf('NationalIdOrPassport')" :key="item.id" class="attachment-current">
          <span>{{ t('emp.currentFile') }}: {{ item.fileName }}</span>
          <a class="btn btn-ghost" :href="mediaUrl(item.fileUrl)" target="_blank" rel="noreferrer">{{ t('emp.openFile') }}</a>
          <button class="btn btn-ghost" type="button" @click="removeAttachment(item.id)">{{ t('emp.deleteAttachment') }}</button>
        </div>
      </label>
      <label>{{ t('emp.residenceId') }}
        <input type="file" :accept="attachmentAccept" @change="residenceId = pickFile($event)" />
        <div v-for="item in filesOf('ResidenceId')" :key="item.id" class="attachment-current">
          <span>{{ t('emp.currentFile') }}: {{ item.fileName }}</span>
          <a class="btn btn-ghost" :href="mediaUrl(item.fileUrl)" target="_blank" rel="noreferrer">{{ t('emp.openFile') }}</a>
          <button class="btn btn-ghost" type="button" @click="removeAttachment(item.id)">{{ t('emp.deleteAttachment') }}</button>
        </div>
      </label>
      <label>{{ t('emp.employmentContract') }}
        <input type="file" :accept="attachmentAccept" @change="employmentContract = pickFile($event)" />
        <div v-for="item in filesOf('EmploymentContract')" :key="item.id" class="attachment-current">
          <span>{{ t('emp.currentFile') }}: {{ item.fileName }}</span>
          <a class="btn btn-ghost" :href="mediaUrl(item.fileUrl)" target="_blank" rel="noreferrer">{{ t('emp.openFile') }}</a>
          <button class="btn btn-ghost" type="button" @click="removeAttachment(item.id)">{{ t('emp.deleteAttachment') }}</button>
        </div>
      </label>
      <label>{{ t('emp.otherAttachments') }}
        <input type="file" multiple :accept="attachmentAccept" @change="otherAttachments = pickFiles($event)" />
        <div v-for="item in filesOf('Other')" :key="item.id" class="attachment-current">
          <span>{{ t('emp.currentFile') }}: {{ item.fileName }}</span>
          <a class="btn btn-ghost" :href="mediaUrl(item.fileUrl)" target="_blank" rel="noreferrer">{{ t('emp.openFile') }}</a>
          <button class="btn btn-ghost" type="button" @click="removeAttachment(item.id)">{{ t('emp.deleteAttachment') }}</button>
        </div>
      </label>
    </section>

    <div v-show="step === 3" class="wizard-review">
      <p class="muted">{{ t('emp.reviewHint') }}</p>
      <section class="stack">
        <h3>{{ t('emp.stepPersonal') }}</h3>
        <div class="kv">
          <p><strong>{{ t('emp.name') }}</strong><span>{{ form.fullName || '—' }}</span></p>
          <p><strong>{{ t('emp.phone') }}</strong><span>{{ form.phone || '—' }}</span></p>
          <p><strong>{{ t('emp.email') }}</strong><span>{{ form.email || '—' }}</span></p>
          <p><strong>{{ t('emp.dateOfBirth') }}</strong><span>{{ form.dateOfBirth || '—' }}</span></p>
          <p><strong>{{ t('emp.country') }}</strong><span>{{ countryName }}</span></p>
          <p v-if="form.countryCode === 'IQ'"><strong>{{ t('emp.province') }}</strong><span>{{ form.province || '—' }}</span></p>
          <p><strong>{{ t('emp.photo') }}</strong><span>{{ photo?.name || t('emp.noFile') }}</span></p>
        </div>
      </section>
      <section class="stack">
        <h3>{{ t('emp.stepJob') }}</h3>
        <div class="kv">
          <p><strong>{{ t('emp.role') }}</strong><span>{{ labelOf(form.role) }}</span></p>
          <p><strong>{{ t('emp.lineManager') }}</strong><span>{{ managerName }}</span></p>
          <p><strong>{{ t('emp.branch') }}</strong><span>{{ branchName }}</span></p>
          <p><strong>{{ t('emp.extraBranches') }}</strong><span>{{ extraBranchNames }}</span></p>
          <p><strong>{{ t('emp.shift') }}</strong><span>{{ shiftName }}</span></p>
          <p><strong>{{ form.role === 'Manager' ? t('emp.managedDepartment') : t('emp.department') }}</strong><span>{{ departmentName }}</span></p>
          <p><strong>{{ t('emp.jobTitle') }}</strong><span>{{ form.jobTitle || '—' }}</span></p>
          <p><strong>{{ t('emp.hireDate') }}</strong><span>{{ form.hireDate || '—' }}</span></p>
          <p><strong>{{ t('emp.salary') }}</strong><span>{{ form.baseSalary }}</span></p>
          <p><strong>{{ t('emp.leaveBalance') }}</strong><span>{{ form.leaveBalanceDays }}</span></p>
          <p><strong>{{ t('emp.clickUpUserId') }}</strong><span>{{ form.clickUpUserId || '—' }}</span></p>
          <p v-if="canAssignPermissions"><strong>{{ t('emp.permissions') }}</strong><span>{{ selectedPermissionNames }}</span></p>
        </div>
      </section>
      <section class="stack">
        <h3>{{ t('emp.stepDocuments') }}</h3>
        <div class="kv">
          <p><strong>{{ t('emp.nationalIdOrPassport') }}</strong><span>{{ nationalIdOrPassport?.name || t('emp.noFile') }}</span></p>
          <p><strong>{{ t('emp.residenceId') }}</strong><span>{{ residenceId?.name || t('emp.noFile') }}</span></p>
          <p><strong>{{ t('emp.employmentContract') }}</strong><span>{{ employmentContract?.name || t('emp.noFile') }}</span></p>
          <p><strong>{{ t('emp.otherAttachments') }}</strong><span>{{ otherAttachments.length ? otherAttachments.map((file) => file.name).join(', ') : t('emp.noFile') }}</span></p>
        </div>
      </section>
    </div>

    <div class="wizard-nav">
      <button v-if="step > 0" class="btn btn-ghost" type="button" @click="back">{{ t('emp.back') }}</button>
      <button v-if="step < 3" class="btn btn-primary" type="submit">{{ t('emp.next') }}</button>
      <button v-else class="btn btn-primary" type="submit">{{ t('emp.save') }}</button>
      <RouterLink v-if="!isNew" class="btn btn-ghost" :to="`/employees/${id}`">{{ t('emp.profile') }}</RouterLink>
      <RouterLink v-if="!isNew && has(PERM.devicesManage)" class="btn btn-ghost" :to="`/employees/${id}/devices`">{{ t('emp.employeeDevices') }}</RouterLink>
      <RouterLink v-if="!isNew && has(PERM.facesManage)" class="btn btn-ghost" :to="`/employees/${id}/face`">{{ t('emp.faceId') }}</RouterLink>
    </div>
  </form>
</template>
