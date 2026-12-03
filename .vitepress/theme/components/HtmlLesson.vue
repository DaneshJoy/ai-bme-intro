<script>
const fragments = import.meta.glob('../../../docs/lessons/html/*.html', {
  query: '?raw',
  import: 'default',
  eager: true
})
// The ?raw strings are already allowlist-sanitized at build time in .vitepress/config.mts.
</script>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  id: { type: String, required: true }
})

const html = computed(() => fragments[`../../../docs/lessons/html/${props.id}.html`] ?? '')
</script>

<template>
  <div v-if="html" class="html-lesson" :data-lesson-id="id" v-html="html"></div>
  <p v-else class="html-lesson-missing" role="alert">
    منبع این جلسهٔ HTML پیدا نشد: {{ id }}
  </p>
</template>
