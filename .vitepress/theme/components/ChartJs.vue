<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const props = defineProps({
  type: { type: String, required: true },
  data: { type: Object, required: true },
  options: { type: Object, default: () => ({}) },
  summary: { type: String, default: '' }
})

const canvas = ref(null)
let chart = null
let ChartLib = null
let resizeObserver = null
let themeObserver = null
let destroyed = false
let renderToken = 0

function mergeOptions() {
  let family = 'Vazirmatn, sans-serif'
  try {
    family = getComputedStyle(document.body).fontFamily || family
  } catch {}
  const rtl = { rtl: true, textDirection: 'rtl' }
  const user = props.options || {}
  const userPlugins = user.plugins || {}
  return {
    responsive: true,
    maintainAspectRatio: false,
    ...user,
    plugins: {
      ...userPlugins,
      legend: { ...rtl, ...(userPlugins.legend || {}), labels: { font: { family }, ...(userPlugins.legend?.labels || {}) } },
      tooltip: { ...rtl, ...(userPlugins.tooltip || {}) }
    }
  }
}

async function createChart() {
  if (!canvas.value) return
  if (chart) {
    chart.destroy()
    chart = null
  }
  const token = ++renderToken
  try {
    if (!ChartLib) ChartLib = (await import('chart.js/auto')).default
  } catch {
    return // Canvas stays empty; figcaption/summary still describes the chart.
  }
  if (destroyed || token !== renderToken) return
  try {
    chart = new ChartLib(canvas.value, {
      type: props.type,
      data: props.data,
      options: mergeOptions()
    })
  } catch {
    chart = null
  }
}

onMounted(() => {
  createChart()
  resizeObserver = new ResizeObserver(() => {
    if (chart) chart.resize()
  })
  resizeObserver.observe(canvas.value)
  themeObserver = new MutationObserver(createChart)
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
})

onUnmounted(() => {
  destroyed = true
  resizeObserver?.disconnect()
  themeObserver?.disconnect()
  if (chart) {
    chart.destroy()
    chart = null
  }
})
</script>

<template>
  <figure class="chart-block" role="img" :aria-label="summary">
    <div class="chart-canvas">
      <canvas ref="canvas"></canvas>
    </div>
    <figcaption v-if="summary">{{ summary }}</figcaption>
  </figure>
</template>
