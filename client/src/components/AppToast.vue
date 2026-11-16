<script setup>
// Frontend: src/components/AppToast.vue
// Place once in App.vue:  <AppToast />
import { toast } from '../useToast'
</script>

<template>
  <transition name="fade">
    <div
      v-if="toast.visible"
      class="toast-notification"
      :class="`toast-${toast.type}`"
      :role="toast.type === 'error' ? 'alert' : 'status'"
      :aria-live="toast.type === 'error' ? 'assertive' : 'polite'"
    >
      {{ toast.text }}
    </div>
  </transition>
</template>