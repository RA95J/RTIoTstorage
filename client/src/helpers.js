import api from './api'

export const getUserInfo = async () => {
  try {
    const res = await api.get('/auth/me')
    return res.data
  } catch {
    return null   // not logged in (401)
  }
}

export default getUserInfo