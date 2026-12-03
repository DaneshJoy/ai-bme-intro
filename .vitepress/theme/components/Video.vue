<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  id: { type: String, required: true },
  title: { type: String, default: '' },
  label: { type: String, default: '' }
})

const playing = ref(false)
const embed = computed(
  () => `https://www.aparat.com/video/video/embed/videohash/${props.id}/vt/frame`
)
const watch = computed(() => `https://www.aparat.com/v/${props.id}`)
</script>

<template>
  <figure class="video">
    <div v-if="!id" class="video-missing" role="alert">شناسهٔ ویدیو تنظیم نشده است.</div>
    <div v-else-if="playing" class="video-frame">
      <iframe
        :src="embed"
        :title="title || label || 'ویدیو'"
        loading="lazy"
        allowfullscreen
        referrerpolicy="no-referrer"
      ></iframe>
    </div>
    <div v-else class="video-frame video-placeholder">
      <button type="button" @click="playing = true">نمایش ویدیو (آنلاین)</button>
    </div>
    <figcaption>
      <span v-if="title || label" class="video-title">{{ title || label }}</span>
      <span class="video-online-note">
        این ویدیو فقط آنلاین در دسترس است و در نسخهٔ آفلاین نمایش داده نمی‌شود.
      </span>
      <a v-if="id" :href="watch" target="_blank" rel="noopener noreferrer">مشاهده در آپارات</a>
    </figcaption>
  </figure>
</template>
