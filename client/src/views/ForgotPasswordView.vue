<!-- pages/forgot-password.vue -->
<!-- Linked from the login page. Asks for an email and requests the reset link. -->
<script setup>
import api from '../api' // <- change to wherever your axios instance lives
import {ref, computed} from 'vue'
const LOGIN_ROUTE = '/login'

//useHead({ title: 'Reset your password' })

const email = ref('')
const status = ref('idle') // idle | loading | sent | error
const message = ref('')

const loading = computed(() => status.value === 'loading')

async function submit() {
  if (!email.value || loading.value) return
  status.value = 'loading'
  message.value = ''

  try {
    // baseURL is '/api', so this hits POST /api/auth/forgot-password
    const res = await api.post('/auth/forgot-password', { email: email.value.trim() })
    message.value = res.data.message
    status.value = 'sent'
  } catch (err) {
    message.value = err.response?.data?.message || 'Something went wrong. Try again in a moment.'
    status.value = 'error'
  }
}
</script>

<template>
  <main class="bling-page">
    <section class="bling-card" aria-labelledby="bling-title">
      <!-- Link requested -->
      <div v-if="status === 'sent'" class="bling-center">
        <div class="bling-hero">
          <div class="bling-badge">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="M3 7l9 6 9-6" />
            </svg>
          </div>
        </div>
        <h1 id="bling-title">Check your email</h1>
        <p class="bling-intro" role="status">{{ message }}</p>
        <p class="bling-footer">
          Nothing after a few minutes? Check spam, or
          <router-link :to="LOGIN_ROUTE">go back to log in</router-link>.
        </p>
      </div>

      <!-- Ask for email -->
      <template v-else>
        <div class="bling-hero">
          <div class="bling-badge">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="5" y="11" width="14" height="9" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
          </div>
        </div>
        <h1 id="bling-title" class="bling-center">Forgot your password?</h1>
        <p class="bling-intro bling-center">
          Enter the email you signed up with and we’ll send you a link to choose a new one.
        </p>

        <form novalidate @submit.prevent="submit">
          <label class="bling-label" for="bling-email">Email address</label>
          <div class="bling-field">
            <input
              id="bling-email"
              v-model="email"
              class="bling-input"
              type="email"
              autocomplete="email"
              inputmode="email"
              required
              :disabled="loading"
            />
          </div>

          <button class="bling-button" type="submit" :disabled="loading || !email">
            {{ loading ? 'Sending link…' : 'Send reset link' }}
          </button>

          <p v-if="status === 'error'" class="bling-error" role="alert">{{ message }}</p>
        </form>

        <p class="bling-footer">
          Remembered it? <router-link :to="LOGIN_ROUTE">Back to log in</router-link>
        </p>
      </template>
    </section>
  </main>
</template>

<!-- Plain CSS, all classes start with "bling-". Move this block into your own stylesheet if you prefer. -->
<style>
.bling-page {
  position: relative;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 1.5rem;
  overflow: hidden;
  background: linear-gradient(160deg, #0b0b1f 0%, #151236 55%, #0d1b2e 100%);
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  color: #fff;
}

/* glowing background blobs */
.bling-page::before,
.bling-page::after {
  content: '';
  position: absolute;
  width: 34rem;
  height: 34rem;
  border-radius: 50%;
  filter: blur(70px);
  opacity: 0.55;
  pointer-events: none;
}
.bling-page::before {
  top: -12rem;
  left: -10rem;
  background: radial-gradient(circle, #7c5cff, transparent 65%);
}
.bling-page::after {
  bottom: -14rem;
  right: -10rem;
  background: radial-gradient(circle, #19e3d1, transparent 65%);
}

/* glass card with gradient border */
.bling-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 26rem;
  padding: 2.25rem 2rem;
  border: 1px solid transparent;
  border-radius: 1.25rem;
  background:
    linear-gradient(rgba(18, 18, 44, 0.78), rgba(18, 18, 44, 0.78)) padding-box,
    linear-gradient(135deg, #9a82ff, #2ee6d6, #ff6fc1) border-box;
  -webkit-backdrop-filter: blur(18px);
  backdrop-filter: blur(18px);
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.5);
}

.bling-center { text-align: center; }

.bling-card h1 {
  margin: 0 0 0.5rem;
  font-size: 1.65rem;
  line-height: 1.2;
  background: linear-gradient(90deg, #ffffff, #c9bfff 60%, #8ff5ea);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.bling-intro {
  margin: 0 0 1.5rem;
  color: #c3c8e4;
  line-height: 1.5;
}

/* icon badge */
.bling-hero {
  position: relative;
  width: 4.5rem;
  height: 4.5rem;
  margin: 0 auto 1.25rem;
}
.bling-badge {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: linear-gradient(135deg, #9a82ff, #2ee6d6);
  box-shadow: 0 0 32px rgba(124, 92, 255, 0.6);
}
.bling-badge svg {
  width: 2rem;
  height: 2rem;
  fill: none;
  stroke: #0b0b1f;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* fields */
.bling-label {
  display: block;
  margin: 1.1rem 0 0.4rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: #e6e9fb;
}
.bling-field { position: relative; }
.bling-input {
  width: 100%;
  box-sizing: border-box;
  padding: 0.75rem 2.9rem 0.75rem 0.9rem;
  font: inherit;
  color: #fff;
  caret-color: #2ee6d6;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 0.6rem;
}
.bling-input:focus-visible {
  outline: 3px solid #2ee6d6;
  outline-offset: 2px;
}
.bling-eye {
  position: absolute;
  top: 50%;
  right: 0.35rem;
  transform: translateY(-50%);
  width: 2.4rem;
  height: 2.4rem;
  display: grid;
  place-items: center;
  background: none;
  border: 0;
  border-radius: 0.5rem;
  color: #c3c8e4;
  cursor: pointer;
}
.bling-eye:hover { color: #fff; }
.bling-eye:focus-visible {
  outline: 3px solid #2ee6d6;
  outline-offset: 1px;
}
.bling-eye svg {
  width: 1.3rem;
  height: 1.3rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* strength meter */
.bling-meter {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 0.6rem;
}
.bling-meter span {
  flex: 1;
  height: 0.35rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
  transition: background 0.25s;
}
.bling-meter b {
  min-width: 4.5rem;
  margin-left: 0.4rem;
  font-size: 0.8rem;
  text-align: right;
  color: #e6e9fb;
}
.bling-meter[data-level='1'] span.is-on { background: #ff6b6b; }
.bling-meter[data-level='2'] span.is-on { background: #ffb84d; }
.bling-meter[data-level='3'] span.is-on { background: #9be564; }
.bling-meter[data-level='4'] span.is-on { background: #2ee6d6; box-shadow: 0 0 10px #2ee6d6; }

.bling-hint,
.bling-error {
  margin: 0.5rem 0 0;
  font-size: 0.88rem;
  line-height: 1.5;
  color: #ff9a9a;
}
.bling-error { margin-top: 1rem; }
.bling-error a { color: #8ff5ea; }

/* shiny button (also used on links) */
.bling-button {
  position: relative;
  display: block;
  width: 100%;
  box-sizing: border-box;
  margin-top: 1.6rem;
  padding: 0.85rem 1rem;
  overflow: hidden;
  font: inherit;
  font-weight: 700;
  text-align: center;
  text-decoration: none;
  color: #0b0b1f;
  background: linear-gradient(135deg, #9a82ff, #2ee6d6);
  border: 0;
  border-radius: 0.7rem;
  box-shadow: 0 8px 30px rgba(124, 92, 255, 0.45);
  cursor: pointer;
}
.bling-button::after {
  content: '';
  position: absolute;
  top: 0;
  left: -60%;
  width: 40%;
  height: 100%;
  background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.55), transparent);
  transform: skewX(-20deg);
  pointer-events: none;
}
.bling-button:hover:not(:disabled) { box-shadow: 0 10px 38px rgba(46, 230, 214, 0.55); }
.bling-button:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 3px;
}
.bling-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}

/* success check + sparks */
.bling-check { width: 100%; height: 100%; }
.bling-check circle,
.bling-check path {
  fill: none;
  stroke: #2ee6d6;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.bling-check path { stroke-width: 4; }
.bling-burst {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
}
.bling-spark {
  position: absolute;
  width: 0.5rem;
  height: 0.5rem;
  margin: -0.25rem 0 0 -0.25rem;
  border-radius: 50%;
  background: hsl(calc(var(--i) * 26) 90% 65%);
  opacity: 0;
  --a: calc(var(--i) * 25.7deg);
}

/* motion only for people who haven't asked to reduce it */
@media (prefers-reduced-motion: no-preference) {
  .bling-page::before { animation: bling-float 14s ease-in-out infinite alternate; }
  .bling-page::after { animation: bling-float 18s ease-in-out infinite alternate-reverse; }
  .bling-badge { animation: bling-pulse 3s ease-in-out infinite; }
  .bling-button:not(:disabled)::after { animation: bling-shine 4s ease-in-out infinite; }
  .bling-check circle { stroke-dasharray: 151; stroke-dashoffset: 151; animation: bling-draw 0.7s ease forwards; }
  .bling-check path { stroke-dasharray: 40; stroke-dashoffset: 40; animation: bling-draw 0.4s 0.55s ease forwards; }
  .bling-spark { animation: bling-pop 1s 0.5s ease-out forwards; }
}

@keyframes bling-float {
  to { transform: translate(4rem, 3rem) scale(1.15); }
}
@keyframes bling-pulse {
  50% { box-shadow: 0 0 48px rgba(46, 230, 214, 0.75); }
}
@keyframes bling-shine {
  0%, 55% { left: -60%; }
  100% { left: 130%; }
}
@keyframes bling-draw {
  to { stroke-dashoffset: 0; }
}
@keyframes bling-pop {
  0% { opacity: 1; transform: rotate(var(--a)) translateY(0) scale(1); }
  100% { opacity: 0; transform: rotate(var(--a)) translateY(-130px) scale(0.2); }
}

/* footer link on the forgot-password page */
.bling-footer {
  margin: 1.5rem 0 0;
  font-size: 0.9rem;
  text-align: center;
  color: #c3c8e4;
}
.bling-footer a { color: #8ff5ea; }
</style>