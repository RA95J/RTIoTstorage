<script setup>
/*
import { ref, computed } from 'vue'
import Navbar from './components/Navbar.vue'
import { useRoute } from 'vue-router'
import {auth} from './auth.js'
//Tässä haetaan user LocalStoragesta
//const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))
const route = useRoute()

// päivittyy kirjautumisen jäläkeen
window.addEventListener('storage', () => {
  user.value = JSON.parse(localStorage.getItem('user') || 'null')
})

// Tässä tarkistus onko käyttäjä kirjautunut sisään
const isLoggedIn = computed(() => !!auth.user.value)
*/
import { auth } from './auth'
import Navbar from './components/Navbar.vue'   // adjust to your real path and name
</script>

<template>
  <Navbar v-if="auth.user" />
  <router-view />
</template>

<!-- template>
  <div class="app-layout">
    <Navbar v-if="auth.user" /> 

    <main class="page-content" :class="{ 'page-content--wide': route.path === '/products' }">
      <router-view />
    </main>
  </div>
</template-->

<style scoped>
.app-layout {
  width: 100%;
  min-height: 100vh;
  background: #f5f5f5;
}

.page-content {
  max-width: 1100px;
  margin: 0 auto;
  padding: 40px 24px;
}

.page-content--wide {
  max-width: none;
  padding: 24px 32px;
}

@media (max-width: 760px) {
  .page-content--wide {
    padding: 16px;
  }
}
</style>