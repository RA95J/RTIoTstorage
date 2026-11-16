// Turns any API/network error into a short English message that tells the user
// WHY something failed, without exposing technical details.

const STATUS_MESSAGES = {
  400: 'The request was not valid. Please check your input and try again.',
  401: 'You need to log in to continue.',
  403: 'You do not have permission to do this.',
  404: 'The item was not found. It may have been deleted.',
  409: 'This action conflicts with existing data. Refresh the page and try again.',
  413: 'The submitted data is too large.',
  429: 'Too many requests. Please wait a moment and try again.',
  500: 'Something went wrong on our side. Please try again later.',
  502: 'The service is temporarily unavailable. Please try again in a moment.',
  503: 'The service is temporarily unavailable. Please try again in a moment.',
  504: 'The server took too long to respond. Please try again.'
}

// Shape sent by the backend errorHandler: { error: { code, message, fields?, requestId } }
const apiError = (error) => {
  const body = error?.response?.data?.error
  return body && typeof body === 'object' ? body : null
}

const reasonFor = (error) => {
  // No response at all: network down, server offline, CORS, timeout
  if (!error?.response) {
    if (error?.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.'
    // Axios error without a response = network problem; anything else is an unexpected bug
    if (error?.isAxiosError) return 'Cannot reach the server. Check your internet connection and try again.'
    return 'Something unexpected happened. Please refresh the page and try again.'
  }

  const { status } = error.response
  const message = apiError(error)?.message

  // The backend only sends messages that are safe to show. Length check guards
  // against odd responses from proxies.
  if (typeof message === 'string' && message.length > 0 && message.length <= 300) return message

  if (STATUS_MESSAGES[status]) return STATUS_MESSAGES[status]
  return status >= 500 ? STATUS_MESSAGES[500] : 'Something went wrong. Please try again.'
}

/**
 * Main helper.
 *   getErrorMessage(error)                        -> "A product with this part number already exists."
 *   getErrorMessage(error, 'Could not save the product')
 *                                                 -> "Could not save the product. This item already exists. ..."
 * On server errors (5xx) a short reference is added so the user can report it.
 */
export const getErrorMessage = (error, action) => {
  let message = reasonFor(error)

  const status = error?.response?.status
  const ref = apiError(error)?.requestId
  if (status >= 500 && typeof ref === 'string') message += ` (Ref: ${ref})`

  return action ? `${action}. ${message}` : message
}

/** Per-field messages from the backend, for highlighting form inputs. Always returns an object. */
export const getFieldErrors = (error) => {
  const fields = apiError(error)?.fields
  if (!fields || typeof fields !== 'object') return {}

  const result = {}
  for (const [key, value] of Object.entries(fields)) {
    if (typeof value === 'string') result[key] = value
  }
  return result
}

/**
 * Use instead of console.error / console.log in catch blocks.
 * Axios errors contain the full request config (including the Authorization
 * header), so they must never be printed in production.
 */
export const logError = (label, error) => {
  if (import.meta.env.DEV) console.error(label, error)
}

/**
 * Optional: call once where the axios instance is created (src/api.js).
 *   setupErrorInterceptor(api, { onUnauthorized: () => router.push('/login') })
 * Only an expired/invalid session triggers it, so a wrong password on the login
 * form is not treated as a logout.
 */
export const setupErrorInterceptor = (api, { onUnauthorized } = {}) => {
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      const code = error?.response?.data?.error?.code
      if (error?.response?.status === 401 && code === 'SESSION_EXPIRED') onUnauthorized?.()
      return Promise.reject(error)
    }
  )
}

/**
 * Safety net for errors nobody caught (a missing try/catch, a bug in a handler).
 * Call once in main.js before app.mount():
 *   installGlobalErrorHandlers(app, showToast)
 * Errors that a view already handles in its own catch never reach this, so the
 * user never sees two messages for the same problem.
 */
export const installGlobalErrorHandlers = (app, notify) => {
  const reported = new WeakSet()

  const report = (error) => {
    if (error && typeof error === 'object') {
      if (reported.has(error)) return
      reported.add(error)
    }
    logError('Unhandled error', error)
    notify(getErrorMessage(error), 'error')
  }

  // Errors thrown in components, lifecycle hooks and event handlers
  app.config.errorHandler = (error) => report(error)

  // Promise rejections nobody caught (e.g. an API call without try/catch)
  window.addEventListener('unhandledrejection', (event) => {
    if (!import.meta.env.DEV) event.preventDefault() // keep production console clean
    report(event.reason)
  })
}