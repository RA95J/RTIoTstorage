<script setup lang="js">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const user = computed(() => JSON.parse(localStorage.getItem('user') || 'null'))

const isAdmin = computed(() => user.value?.role === 'admin')
const isUser = computed(() => user.value?.role === 'user')

const logout = () => {
  localStorage.removeItem('user')
  localStorage.removeItem('userId')
  localStorage.removeItem('role')

  window.dispatchEvent(new Event('storage'))

  router.push('/')
}

</script>

<template>
  <nav class="navbar">
    <div class="navbar-inner">
      <div class="logo"></div>

      <div class="nav-links">
        <router-link v-if="isUser || isAdmin" to="/products">Products</router-link>
        <router-link v-if="isUser || isAdmin" to="/loans">Loans</router-link>

        <router-link v-if="isAdmin" to="/shelves">Shelves</router-link>
        <router-link v-if="isAdmin" to="/manage-products">Manage Products</router-link>
        <router-link v-if="isAdmin" to="/users">Users</router-link>
        
        <button class="logout-btn" @click="logout">
          Logout
        </button>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  width: 100%;
  background: #24364a;
}

.navbar-inner {
  width: 100%;
  padding: 18px 24px;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
}

.logo {
  color: white;
  font-size: 1.8rem;
  font-weight: 600;
}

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

@media (max-width: 768px) {
  .navbar-inner {
    flex-direction: column;
    align-items: flex-start;
  }

  .nav-links {
    gap: 16px;
  }
}
</style>