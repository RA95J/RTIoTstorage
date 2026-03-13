<script setup>
import Navbar from './components/Navbar.vue'
</script>

<template>
  <div class="app-layout">
    <Navbar />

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