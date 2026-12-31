<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { employeesApi } from '@/api/employees'
import { lookupsApi } from '@/api/lookups'
import { profileApi } from '@/api/profile'
import type { Country, Profile } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import { useToastStore } from '@/stores/toast'
import { mediaUrl } from '@/utils/form'
import { messageOf } from '@/utils/errors'

const toast = useToastStore()
const { t } = useI18n()
const profile = ref<Profile | null>(null)
const countries = ref<Country[]>([])
const provinces = ref<string[]>([])
const photo = ref<File | null>(null)
const form = reactive({
  fullName: '',
  email: '',
  phone: '',
  password: '',
  department: '',
  jobTitle: '',
  dateOfBirth: '',
  countryCode: '',
  province: '',
})

async function loadProvinces() {
  provinces.value = form.countryCode ? await lookupsApi.provinces(form.countryCode) : []
}

onMounted(async () => {
  try {
    countries.value = await lookupsApi.countries()
    profile.value = await profileApi.get()
    Object.assign(form, {
      fullName: profile.value.fullName,
      email: profile.value.email,
      phone: profile.value.phone,
      department: profile.value.department || '',
      jobTitle: profile.value.jobTitle || '',
      dateOfBirth: profile.value.dateOfBirth || '',
      countryCode: profile.value.countryCode || '',
      province: profile.value.province || '',
    })
    await loadProvinces()
  } catch (err) {
    toast.error(messageOf(err))
  }
})

async function save() {
  try {
    profile.value = await profileApi.update({
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      password: form.password || undefined,
      department: form.department,
      jobTitle: form.jobTitle,
      dateOfBirth: form.dateOfBirth || undefined,
      countryCode: form.countryCode || undefined,
      province: form.province || undefined,
    })
    if (photo.value) {
      await employeesApi.updateMeForm({
        fullName: form.fullName,
        phone: form.phone,
        email: form.email,
        department: form.department,
        jobTitle: form.jobTitle,
        dateOfBirth: form.dateOfBirth,
        countryCode: form.countryCode,
        province: form.province,
      }, photo.value)
    } else {
      await employeesApi.updateMeJson({
        fullName: form.fullName,
        phone: form.phone,
        email: form.email,
        department: form.department,
        jobTitle: form.jobTitle,
        dateOfBirth: form.dateOfBirth || undefined,
        countryCode: form.countryCode || undefined,
        province: form.province || undefined,
      })
    }
    toast.ok(t('me.updated'))
  } catch (err) {
    toast.error(messageOf(err))
  }
}

async function saveFcm() {
  try {
    await profileApi.updateFcmToken('web-admin')
    toast.ok(t('me.tokenUpdated'))
  } catch (err) {
    toast.error(messageOf(err))
  }
}
</script>

<template>
  <PageHeader :title="t('me.title')" :subtitle="t('me.subtitle')" :crumb="t('common.setting')" />
  <form class="card stack" @submit.prevent="save">
    <div class="person">
      <div class="avatar" style="width:72px;height:72px">
        <img v-if="profile?.avatarUrl" :src="mediaUrl(profile.avatarUrl)" alt="" />
        <span v-else>{{ form.fullName.slice(0, 1) || 'T' }}</span>
      </div>
      <div>
        <strong>{{ form.fullName || t('me.title') }}</strong>
        <div class="muted">{{ t('me.salary', { value: profile?.baseSalary ?? '—' }) }}</div>
      </div>
    </div>
    <div class="grid-2">
      <label>{{ t('me.name') }} <input v-model="form.fullName" required /></label>
      <label>{{ t('me.email') }} <input v-model="form.email" type="text" inputmode="email" autocomplete="email" required /></label>
      <label>{{ t('me.phone') }} <input v-model="form.phone" required /></label>
      <label>{{ t('me.newPassword') }} <input v-model="form.password" type="password" /></label>
      <label>{{ t('me.department') }} <input :value="form.department" disabled /></label>
      <label>{{ t('me.jobTitle') }} <input v-model="form.jobTitle" /></label>
      <label>{{ t('me.dateOfBirth') }} <input v-model="form.dateOfBirth" type="date" /></label>
      <label>{{ t('me.country') }}
        <select v-model="form.countryCode" @change="loadProvinces">
          <option value="">{{ t('me.select') }}</option>
          <option v-for="item in countries" :key="item.code" :value="item.code">{{ item.name }}</option>
        </select>
      </label>
      <label v-if="form.countryCode === 'IQ'">{{ t('me.province') }}
        <select v-model="form.province">
          <option v-for="item in provinces" :key="item" :value="item">{{ item }}</option>
        </select>
      </label>
      <label>{{ t('me.photo') }} <input type="file" accept="image/*" @change="photo = ($event.target as HTMLInputElement).files?.[0] || null" /></label>
    </div>
    <div class="row">
      <button class="btn btn-primary">{{ t('me.save') }}</button>
      <button class="btn btn-ghost" type="button" @click="saveFcm">{{ t('me.updateToken') }}</button>
    </div>
  </form>
</template>
