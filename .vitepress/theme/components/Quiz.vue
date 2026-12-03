<script setup>
import { computed, ref, useId } from 'vue'

const props = defineProps({
  question: { type: String, required: true },
  options: { type: Array, required: true },
  answer: { type: Number, required: true },
  explanation: { type: String, default: '' }
})

// useId() works on server and client and needs no DOM ids on the inputs.
const name = useId()
const picked = ref(null)
const checked = ref(false)
const correct = computed(() => checked.value && picked.value === props.answer)
const wrong = computed(() => checked.value && picked.value !== props.answer)

function check() {
  checked.value = true
}

function reset() {
  checked.value = false
  picked.value = null
}
</script>

<template>
  <fieldset class="quiz">
    <legend>{{ question }}</legend>
    <label v-for="(option, i) in options" :key="i" class="quiz-option">
      <input v-model="picked" type="radio" :name="name" :value="i" />
      <span>{{ option }}</span>
    </label>
    <div class="quiz-actions">
      <button type="button" @click="check">بررسی پاسخ</button>
      <button type="button" @click="reset">تلاش دوباره</button>
    </div>
    <p v-if="correct" class="quiz-result quiz-correct" aria-live="polite">
      درست است.{{ explanation ? ' ' + explanation : '' }}
    </p>
    <p v-else-if="wrong" class="quiz-result quiz-wrong" aria-live="polite">
      پاسخ درست نیست.{{ explanation ? ' ' + explanation : '' }}
    </p>
    <noscript>سؤال: {{ question }} — گزینه‌ها: {{ options.join('، ') }}</noscript>
  </fieldset>
</template>
