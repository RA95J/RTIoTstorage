import { reactive } from 'vue'
import api from './api'

export const auth = reactive({
  user: null,
  loaded: false,

  async fetchMe() {
    try {
      const res = await api.get('/auth/me')
      auth.user = res.data
    } catch {
      auth.user = null
    }
    auth.loaded = true
  },

  async login(username, password) {
    const res = await api.post('/auth/login', { username, password })
    auth.user = res.data.user
    auth.loaded = true
  },

  async logout() {
    try {
      await api.post('/auth/logout')
    } finally {
      auth.user = null
    }
  },
})