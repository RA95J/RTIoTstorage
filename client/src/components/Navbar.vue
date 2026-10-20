<script setup lang="js">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '../api'

const router = useRouter()
const route = useRoute()

// --- user state (from the API) ---
const user = ref(null)

async function fetchUser() {
  try {
    const { data } = await api.get('/auth/me')
    user.value = data
  } catch {
    user.value = null // 401 or network error: treat as logged out
  }
}

// Load on mount, and again after navigation if we have no user yet
// (e.g. right after login redirects away from /login)
onMounted(fetchUser)
watch(
  () => route.fullPath,
  () => { if (!user.value) fetchUser() }
)

const isRoot = computed(() => user.value?.role === 'root')
const isAdmin = computed(() => user.value?.role === 'admin')
const isUser = computed(() => user.value?.role === 'user')
const isStaff = computed(() => isAdmin.value || isRoot.value)
const isLoggedIn = computed(() => isUser.value || isStaff.value)

const initial = computed(() => user.value?.username?.charAt(0).toUpperCase() ?? '')
const roleClass = computed(() => `role-${user.value?.role ?? 'user'}`)

// --- dropdown state ---
const open = ref(false)
const root = ref(null)
const toggleButton = ref(null)

const toggle = () => { open.value = !open.value }

function close({ returnFocus = false } = {}) {
  open.value = false
  if (returnFocus) toggleButton.value?.focus()
}

function onDocumentClick(event) {
  if (open.value && root.value && !root.value.contains(event.target)) close()
}

function onKeydown(event) {
  if (event.key === 'Escape' && open.value) close({ returnFocus: true })
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})

// --- logout ---
const logout = async () => {
  try {
    await api.post('/auth/logout')
  } finally {
    user.value = null
    close()
    router.push('/login')
  }
}
</script>

<template>
  <nav class="navbar">
    <div class="navbar-inner">
      <div class="logo"></div>

      <div class="nav-links">
        <router-link v-if="isLoggedIn" to="/products">Products</router-link>
        <router-link v-if="isLoggedIn" to="/loans">Loans</router-link>

        <router-link v-if="isStaff" to="/shelves">Shelves</router-link>
        <router-link v-if="isStaff" to="/manage-products">Manage Products</router-link>
        <router-link v-if="isStaff" to="/users">Users</router-link>
      </div>

      <div v-if="user" ref="root" class="account">
        <button
          ref="toggleButton"
          class="account-trigger"
          type="button"
          aria-haspopup="true"
          aria-controls="account-info"
          :aria-expanded="open"
          @click="toggle"
        >
          <span class="avatar" aria-hidden="true">{{ initial }}</span>
          <span class="trigger-name">{{ user.username }}</span>
          <svg class="chevron" :class="{ flipped: open }" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M3 5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <Transition name="pop">
          <div v-if="open" id="account-info" class="infobox" role="region" aria-label="Account information">
            <dl>
              <div class="row">
                <dt>Username</dt>
                <dd>{{ user.username }}</dd>
              </div>
              <div class="row">
                <dt>Email</dt>
                <dd class="email">{{ user.email }}</dd>
              </div>
              <div class="row">
                <dt>Role</dt>
                <dd><span class="role" :class="roleClass">{{ user.role }}</span></dd>
              </div>
            </dl>
          </div>
        </Transition>
      </div>

      <button v-if="user" class="logout-btn" @click="logout">Logout</button>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  --navy: #24364a;
  --navy-hover: #2f4660;
  --navy-line: rgba(255, 255, 255, 0.25);
  --panel-bg: #ffffff;
  --panel-border: #dde2e8;
  --text: #1c2530;
  --text-muted: #5d6877;
  --focus: #8ec5ff;

  width: 100%;
  background: var(--navy);
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
}

.navbar-inner {
  display: flex; /* your original was missing this, so justify-content did nothing */
  align-items: center;
  gap: 24px;
  width: 100%;
  padding: 18px 24px;
  box-sizing: border-box;
}

.logo {
  color: white;
  font-size: 1.8rem;
  font-weight: 600;
}

/* Links */
.nav-links {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
}

.nav-links a {
  color: white;
  text-decoration: none;
  font-weight: 500;
  padding-bottom: 4px;
}

.nav-links a.router-link-active {
  border-bottom: 2px solid white;
}

/* Account trigger: pushed to the right edge */
.account {
  position: relative;
  margin-left: auto;
}

.account-trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 12px 4px 4px;
  background: transparent;
  border: 1px solid var(--navy-line);
  border-radius: 999px;
  color: white;
  font: inherit;
  cursor: pointer;
  transition: background 0.15s ease;
}

.account-trigger:hover,
.account-trigger[aria-expanded='true'] {
  background: var(--navy-hover);
}

.account-trigger:focus-visible,
.logout-btn:focus-visible,
.nav-links a:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 3px;
}

.avatar {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: white;
  color: var(--navy);
  font-size: 0.9rem;
  font-weight: 700;
}

.trigger-name {
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}

.chevron {
  opacity: 0.8;
  transition: transform 0.15s ease;
}

.chevron.flipped {
  transform: rotate(180deg);
}

/* Info box */
.infobox {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 50;
  width: 288px;
  max-width: calc(100vw - 48px);
  padding: 4px 16px;
  box-sizing: border-box;
  background: var(--panel-bg);
  border: 1px solid var(--panel-border);
  border-radius: 10px;
  box-shadow: 0 10px 28px rgba(15, 25, 40, 0.28);
  transform-origin: top right;
}

dl {
  margin: 0;
}

.row {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 0;
}

.row + .row {
  border-top: 1px solid var(--panel-border);
}

dt {
  font-size: 0.78rem;
  color: var(--text-muted);
}

dd {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text);
  overflow-wrap: anywhere;
}

/* Role badge */
.role {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 600;
}

.role-user {
  background: #e3edfb;
  color: #1a4a99;
}

.role-admin {
  background: #fff0d1;
  color: #85500a;
}

.role-root {
  background: #fde3e3;
  color: #a02020;
}

/* Logout */
.logout-btn {
  padding: 8px 16px;
  background: white;
  border: 1px solid white;
  border-radius: 6px;
  color: var(--navy);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease;
}

.logout-btn:hover {
  background: #e6ecf3;
}

/* Dropdown animation */
.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.12s ease, transform 0.12s ease;
}

.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}

@media (prefers-reduced-motion: reduce) {
  .pop-enter-active,
  .pop-leave-active,
  .chevron,
  .account-trigger,
  .logout-btn {
    transition: none;
  }
}

@media (max-width: 768px) {
  .navbar-inner {
    flex-direction: column;
    align-items: flex-start;
  }

  .nav-links {
    gap: 16px;
  }

  .account {
    margin-left: 0;
  }

  /* Open toward the right so it doesn't run off the left edge of the screen */
  .infobox {
    right: auto;
    left: 0;
    transform-origin: top left;
  }
}
</style>