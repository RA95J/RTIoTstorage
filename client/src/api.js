import axios from 'axios'
const PUBLIC_PATHS = ['/login', '/forgot-password', '/reset-password']
const api = axios.create({
  baseURL: '/api',                          // or '/api' if you have a proxy
  withCredentials: true,                  // sends the session cookie
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const onPublicPage = PUBLIC_PATHS.some((p) => window.location.pathname.startsWith(p))
    if (err.response?.status === 401 && !onPublicPage) {
      //localStorage.clear()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)


export default api