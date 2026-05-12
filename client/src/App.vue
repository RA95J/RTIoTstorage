<script setup>
import { ref, computed } from 'vue'
import Navbar from './components/Navbar.vue'

//Tässä haetaan user LocalStoragesta
const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

// päivittyy kirjautumisen jäläkeen
window.addEventListener('storage', () => {
  user.value = JSON.parse(localStorage.getItem('user') || 'null')
})

// Tässä tarkistus onko käyttäjä kirjautunut sisään
const isLoggedIn = computed(() => !!user.value)

</script>

<template>
  <div class="app-layout">
    <Navbar v-if="isLoggedIn" /> 

    <main class="page-content">
      <router-view />
    </main>
  </div>
</template>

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
</style>