<script setup>
import { ref } from 'vue'
import { completeMessage } from './puzzle'
import { LockKeyhole } from '@lucide/vue'

defineProps({ allWon: Boolean })
const emit = defineEmits(['unlock'])
const digits = ref('')
const error = ref('')
const field = ref()
const checking = ref(false)

// Local play reminder. Only the digest is bundled with the game.
async function verify() {
  if (checking.value) return
  const input = digits.value
  checking.value = true
  try {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
    const digest = Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('')
    if (digest === '2fcee2186577ae76dcee0b4505476fe03e11cb1d229bf97c88d305551e43905f') {
      emit('unlock')
      return
    }
    error.value = '密碼不正確，請再試一次'
    digits.value = ''
    field.value.focus()
  } catch {
    error.value = '請使用安全連線開啟遊戲'
  } finally {
    checking.value = false
  }
}
</script>

<template>
  <form class="limit" autocomplete="off" @submit.prevent="verify">
    <LockKeyhole aria-hidden="true" />
    <h2>{{ allWon ? completeMessage : '這一輪完成兩關了！' }}</h2>
    <label for="passcode">請家長輸入密碼，再玩兩關</label>
    <input id="passcode" ref="field" type="password" inputmode="numeric" maxlength="6"
      autocomplete="off" aria-label="家長密碼" :value="digits" :aria-invalid="!!error"
      @input="digits = $event.target.value = $event.target.value.replace(/\D/g, ''); error = ''">
    <div role="alert">{{ error }}</div>
    <button class="gold" :disabled="checking || digits.length !== 6">繼續玩</button>
  </form>
</template>
