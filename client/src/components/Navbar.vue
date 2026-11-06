<script setup lang="js">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { auth } from '../auth'

const router = useRouter()
const route = useRoute()

// --- role helpers (auth.user is filled by the router guard) ---
const isRoot = computed(() => auth.user?.role === 'root')
const isAdmin = computed(() => auth.user?.role === 'admin')
const isUser = computed(() => auth.user?.role === 'user')
const isStaff = computed(() => isAdmin.value || isRoot.value)
const isLoggedIn = computed(() => isUser.value || isStaff.value)

const initial = computed(() => auth.user?.username?.charAt(0).toUpperCase() ?? '')
const roleClass = computed(() => `role-${auth.user?.role ?? 'user'}`)

// --- dropdown + mobile menu state ---
const accountOpen = ref(false)
const menuOpen = ref(false)
const root = ref(null)
const accountButton = ref(null)
const menuButton = ref(null)

const toggleAccount = () => {
  accountOpen.value = !accountOpen.value
  if (accountOpen.value) menuOpen.value = false
}

const toggleMenu = () => {
  menuOpen.value = !menuOpen.value
  if (menuOpen.value) accountOpen.value = false
}

function closeAll({ returnFocus = false } = {}) {
  const hadAccount = accountOpen.value
  const hadMenu = menuOpen.value
  accountOpen.value = false
  menuOpen.value = false
  if (returnFocus) {
    if (hadAccount) accountButton.value?.focus()
    else if (hadMenu) menuButton.value?.focus()
  }
}

function onDocumentClick(event) {
  if (root.value && !root.value.contains(event.target)) closeAll()
}

function onKeydown(event) {
  if (event.key === 'Escape' && (accountOpen.value || menuOpen.value)) {
    closeAll({ returnFocus: true })
  }
}

// Sulje valikot aina kun sivu vaihtuu
watch(() => route.fullPath, () => closeAll())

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
  closeAll()
  await auth.logout()
  router.push('/login')
}
</script>

<template>
  <header ref="root" class="navbar">
    <nav class="navbar-inner" aria-label="Main navigation">
      <router-link class="brand" :to="isLoggedIn ? '/products' : '/login'" aria-label="IoRT Labs – home">
        <img class="brand-logo" src="/IoRTLabs.jpeg" alt="" height="34" />
        <span class="brand-name"></span> <!-- Tähän otsikko tai nimi sovellukselle -->
      </router-link>

      <div v-if="isLoggedIn" id="main-menu" class="nav-links" :class="{ open: menuOpen }">
        <router-link to="/products">Products</router-link>
        <router-link to="/loans">Loans</router-link>

        <template v-if="isStaff">
          <router-link to="/shelves">Shelves</router-link>
          <router-link to="/manage-products">Manage Products</router-link>
          <router-link to="/users">Users</router-link>
        </template>
      </div>

      <div v-if="auth.user" class="account">
        <button
          ref="accountButton"
          class="account-trigger"
          type="button"
          aria-haspopup="true"
          aria-controls="account-info"
          :aria-expanded="accountOpen"
          @click="toggleAccount"
        >
          <span class="avatar" aria-hidden="true">{{ initial }}</span>
          <span class="trigger-name">{{ auth.user.username }}</span>
          <svg class="chevron" :class="{ flipped: accountOpen }" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M3 5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <Transition name="pop">
          <div v-if="accountOpen" id="account-info" class="infobox" role="region" aria-label="Account information">
            <dl>
              <div class="row">
                <dt>Username</dt>
                <dd>{{ auth.user.username }}</dd>
              </div>
              <div class="row">
                <dt>Email</dt>
                <dd>{{ auth.user.email }}</dd>
              </div>
              <div class="row">
                <dt>Role</dt>
                <dd><span class="role" :class="roleClass">{{ auth.user.role }}</span></dd>
              </div>
            </dl>

            <div class="infobox-footer">
              <button class="btn btn-secondary logout-btn" type="button" @click="logout">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
                </svg>
                Logout
              </button>
            </div>
          </div>
        </Transition>
      </div>

      <button
        v-if="isLoggedIn"
        ref="menuButton"
        class="menu-toggle"
        type="button"
        aria-controls="main-menu"
        :aria-expanded="menuOpen"
        :aria-label="menuOpen ? 'Close menu' : 'Open menu'"
        @click="toggleMenu"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path v-if="!menuOpen" d="M4 7h16M4 12h16M4 17h16" />
          <path v-else d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </nav>
  </header>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 80; /* lainakärryn taustan (90) ja laatikon (100) alla */
  width: 100%;
  background-color: var(--bg-card);
  border-bottom: 1px solid var(--border-soft);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.05);
}

/* Sama leveys ja sivutäyte kuin sivujen sisällöllä (main.css) */
.navbar-inner {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
  width: 100%;
  max-width: var(--page-max-width);   /* oli 1200px */
  min-height: 64px;
  margin: 0 auto;
  padding: 0 var(--page-gutter);      /* oli 0 var(--spacing-lg) */
}

/* ---------- Brändi ---------- */
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-main);
  text-decoration: none;
  font-weight: 700;
  font-size: 1.15rem;
  letter-spacing: -0.01em;
  border-radius: var(--radius);
}

.brand-logo {
  display: block;
  height: 34px;
  width: auto;
  border-radius: 6px;
  object-fit: contain;
}

/* ---------- Linkit ---------- */
.nav-links {
  display: flex;
  align-items: center;
  gap: 4px;
}

.nav-links a {
  padding: 0.5rem 0.9rem;
  border-radius: var(--radius);
  color: var(--text-muted);
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 600;
  white-space: nowrap;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.nav-links a:hover {
  background: var(--bg-main);
  color: var(--text-main);
}

.nav-links a.router-link-active {
  background: var(--primary-focus);
  color: var(--primary-hover);
}

/* ---------- Näppäimistöfokus ---------- */
.brand:focus-visible,
.nav-links a:focus-visible,
.account-trigger:focus-visible,
.menu-toggle:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--primary-focus);
  border-color: var(--primary);
}

/* ---------- Tili ---------- */
.account {
  position: relative;
  margin-left: auto;
}

.account-trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 12px 4px 4px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 999px;
  color: var(--text-main);
  font: inherit;
  font-size: 0.95rem;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.account-trigger:hover,
.account-trigger[aria-expanded='true'] {
  background: var(--bg-main);
  border-color: #94a3b8;
}

.avatar {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  font-size: 0.85rem;
  font-weight: 700;
}

.trigger-name {
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}

.chevron {
  color: var(--text-muted);
  transition: transform 0.15s ease;
}

.chevron.flipped {
  transform: rotate(180deg);
}

/* ---------- Tilin tietolaatikko ---------- */
.infobox {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 50;
  width: 288px;
  max-width: calc(100vw - 32px);
  padding: 4px var(--spacing-md) var(--spacing-md);
  background: var(--bg-card);
  border: 1px solid var(--border-soft);
  border-radius: var(--radius);
  box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.15), 0 4px 6px -2px rgba(15, 23, 42, 0.05);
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
  border-top: 1px solid #f1f5f9;
}

dt {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text-muted);
}

dd {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text-main);
  overflow-wrap: anywhere;
}

.role {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 700;
}

.role-user { background: #e3edfb; color: #1a4a99; }
.role-admin { background: #fff0d1; color: #85500a; }
.role-root { background: #fde3e3; color: #a02020; }

.infobox-footer {
  padding-top: var(--spacing-md);
  border-top: 1px solid #f1f5f9;
}

.logout-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
  width: 100%;
}

/* ---------- Hampurilaisnappi (vain mobiili) ---------- */
.menu-toggle {
  display: none;
  place-items: center;
  width: 40px;
  height: 40px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  color: var(--text-main);
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.menu-toggle:hover {
  background: var(--bg-main);
}

/* ---------- Animaatio ---------- */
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
  .menu-toggle,
  .nav-links a {
    transition: none;
  }
}

/* ---------- Mobiili ---------- */
@media (max-width: 900px) {
  .navbar-inner {
    flex-wrap: wrap;
    gap: var(--spacing-sm) var(--spacing-md);
    padding: var(--spacing-sm) var(--page-gutter);   /* oli var(--spacing-sm) var(--spacing-md) */
  }

  .menu-toggle {
    display: grid;
  }

  /* Linkit avautuvat omalle rivilleen otsikkorivin alle */
  .nav-links {
    display: none;
    order: 10;
    flex-direction: column;
    align-items: stretch;
    width: 100%;
    padding: var(--spacing-sm) 0 var(--spacing-md);
    border-top: 1px solid #f1f5f9;
  }

  .nav-links.open {
    display: flex;
  }

  /* Isompi kosketusalue */
  .nav-links a {
    padding: 0.8rem var(--spacing-md);
  }

  .trigger-name {
    display: none;
  }

  .account-trigger {
    padding-right: 8px;
  }
}
</style>