// helpers.js
import { ref } from 'vue'
import api from './api'

export const user = ref(null)

export async function getUserInfo() {
  try {
    const res = await api.get('/auth/me')
    user.value = res.data // or res.data.user if the response is wrapped
  } catch (err) {
    console.error('/auth/me failed:', err.response?.status, err.response?.data || err.message)
    user.value = null
  }
  return user.value
}

export default getUserInfo