<script setup>
import { useRoute } from 'vue-router'
import { auth } from './auth'
import Navbar from './components/Navbar.vue'   // adjust to your real path and name
import AppToast from './components/AppToast.vue'
</script>

<template>
  <Navbar v-if="auth.user" />
  <router-view />
  <AppToast />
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