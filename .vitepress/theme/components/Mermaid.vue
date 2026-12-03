<script>
// Shared across instances: cached module and unique render ids.
let mermaidApi = null
let renderSeq = 0
</script>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const props = defineProps({
  source: { type: String, required: true },
  label: { type: String, default: '' }
})

const code = ref('')
const svg = ref('')
const failed = ref(false)
let observer = null

try {
  code.value = decodeURIComponent(props.source)
} catch {
  code.value = props.source
}

async function render() {
  if (!code.value.trim()) return
  failed.value = false
  try {
    if (!mermaidApi) mermaidApi = (await import('mermaid')).default
    mermaidApi.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: document.documentElement.classList.contains('dark') ? 'dark' : 'default',
      fontFamily: 'Vazirmatn, sans-serif'
    })
    const out = await mermaidApi.render('mmd-' + ++renderSeq, code.value)
    svg.value = out.svg
  } catch {
    failed.value = true
  }
}

onMounted(() => {
  render()
  observer = new MutationObserver(render)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
})

onUnmounted(() => {
  observer?.disconnect()
  observer = null
})
</script>

<template>
  <figure class="mermaid-block">
    <p v-if="failed" class="mermaid-error" role="alert">
      ترسیم نمودار ممکن نشد؛ منبع نمودار در ادامه آمده است.
    </p>
    <div v-if="svg" class="mermaid-svg" role="img" :aria-label="label || 'نمودار'" v-html="svg"></div>
    <pre v-else class="mermaid-fallback" dir="ltr">{{ code }}</pre>
    <figcaption v-if="label">{{ label }}</figcaption>
  </figure>
</template>
