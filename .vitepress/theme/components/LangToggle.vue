<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

const { site, localeIndex } = useData()

const isEn = computed(() => localeIndex.value === 'en')
const label = computed(() => (isEn.value ? 'فا' : 'EN'))
const ariaLabel = computed(() => (isEn.value ? 'Switch language' : 'تغییر زبان'))

function go(next: 'fa' | 'en') {
  try {
    localStorage.setItem('lang', next)
  } catch {
    /* private mode */
  }

  const base = site.value.base
  const path = window.location.pathname
  let target = path

  if (next === 'en' && path.startsWith(base)) {
    target = base + 'en/' + path.slice(base.length)
  } else if (next === 'fa' && path.startsWith(base + 'en/')) {
    target = base + path.slice(base.length + 3)
  }

  const url = new URL(window.location.href)
  url.pathname = target
  url.searchParams.delete('lang')
  window.location.assign(url.toString())
}

function toggle() {
  go(isEn.value ? 'fa' : 'en')
}
</script>

<template>
  <button class="lang-toggle" type="button" :aria-label="ariaLabel" @click="toggle">
    {{ label }}
  </button>
</template>
