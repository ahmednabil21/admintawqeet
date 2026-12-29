<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useI18n } from '@/composables/useI18n'

const emit = defineEmits<{
  captured: [files: File[]]
}>()

const { t } = useI18n()
const video = ref<HTMLVideoElement | null>(null)
const files = ref<File[]>([])
const previews = ref<string[]>([])
const error = ref('')
let stream: MediaStream | null = null

async function start() {
  error.value = ''
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
    if (video.value) video.value.srcObject = stream
  } catch {
    error.value = t('face.cameraError')
  }
}

function stop() {
  stream?.getTracks().forEach((track) => track.stop())
  stream = null
}

async function capture() {
  if (!video.value) return
  const canvas = document.createElement('canvas')
  canvas.width = video.value.videoWidth || 640
  canvas.height = video.value.videoHeight || 480
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.drawImage(video.value, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9))
  if (!blob) return
  const file = new File([blob], `face-${files.value.length + 1}.jpg`, { type: 'image/jpeg' })
  files.value = [...files.value, file]
  previews.value = [...previews.value, URL.createObjectURL(blob)]
}

function reset() {
  previews.value.forEach((url) => URL.revokeObjectURL(url))
  files.value = []
  previews.value = []
}

function submit() {
  emit('captured', files.value)
}

onBeforeUnmount(() => {
  stop()
  reset()
})

defineExpose({ start, stop, reset })
</script>

<template>
  <div class="stack">
    <p v-if="error" class="alert">{{ error }}</p>
    <video ref="video" class="camera" autoplay playsinline muted></video>
    <div class="row">
      <button class="btn" type="button" @click="start">{{ t('face.startCamera') }}</button>
      <button class="btn btn-primary" type="button" @click="capture">{{ t('face.capture') }}</button>
      <button class="btn btn-ghost" type="button" @click="reset">{{ t('face.clear') }}</button>
      <button class="btn btn-primary" type="button" :disabled="files.length < 5" @click="submit">
        {{ t('face.send', { count: files.length }) }}
      </button>
    </div>
    <p class="muted">{{ t('face.shotsHint') }}</p>
    <div class="photo-grid">
      <img v-for="(src, index) in previews" :key="src" :src="src" :alt="t('face.shot', { n: index + 1 })" />
    </div>
  </div>
</template>
