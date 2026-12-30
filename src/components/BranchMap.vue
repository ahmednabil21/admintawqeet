<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import L from 'leaflet'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

const props = defineProps<{
  latitude: number
  longitude: number
  radiusMeters: number
}>()

const emit = defineEmits<{
  pick: [payload: { latitude: number; longitude: number }]
}>()

const el = ref<HTMLDivElement | null>(null)
let map: L.Map | null = null
let marker: L.Marker | null = null
let circle: L.Circle | null = null

L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
})

function render() {
  if (!map) return
  const latlng: L.LatLngExpression = [props.latitude, props.longitude]
  if (!marker) marker = L.marker(latlng).addTo(map)
  else marker.setLatLng(latlng)
  if (!circle) {
    circle = L.circle(latlng, { radius: props.radiusMeters, color: '#22c55e' }).addTo(map)
  } else {
    circle.setLatLng(latlng)
    circle.setRadius(props.radiusMeters)
  }
  map.setView(latlng, map.getZoom() || 13)
}

onMounted(() => {
  if (!el.value) return
  map = L.map(el.value).setView([props.latitude, props.longitude], 13)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap',
  }).addTo(map)
  map.on('click', (event: L.LeafletMouseEvent) => {
    emit('pick', { latitude: event.latlng.lat, longitude: event.latlng.lng })
  })
  render()
  requestAnimationFrame(() => map?.invalidateSize())
})

watch(() => [props.latitude, props.longitude, props.radiusMeters], render)

onBeforeUnmount(() => {
  map?.remove()
  map = null
})
</script>

<template>
  <div ref="el" class="map"></div>
</template>
