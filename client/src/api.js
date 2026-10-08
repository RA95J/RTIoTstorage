import axios from 'axios'

const api = axios.create({
  baseURL: '/api',                          // or '/api' if you have a proxy
  withCredentials: true,                  // sends the session cookie
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !window.location.pathname.includes('/login')) {
      localStorage.clear()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api