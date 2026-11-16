// Frontend: src/useToast.js
//
// One shared toast for the whole app (instead of a separate copy in every view).
// Use inside components:   const { showToast } = useToast()
// Use outside components:  import { showToast } from './useToast'

import { ref } from 'vue'

export const toast = ref({ visible: false, text: '', type: 'success' })

let timer = null

export const showToast = (text, type = 'success') => {
  toast.value = { visible: true, text, type }
  clearTimeout(timer)
  // Errors stay visible longer so the reason can be read
  timer = setTimeout(() => (toast.value.visible = false), type === 'error' ? 7000 : 3500)
}

export const useToast = () => ({ toast, showToast })