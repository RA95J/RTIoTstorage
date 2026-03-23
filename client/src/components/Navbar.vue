<script setup lang="js">

</script>

<template>
  <nav class="navbar">
    <div class="navbar-inner">
      <div class="logo"></div>

      <div class="nav-links">
        <router-link to="/users">Users</router-link>
        <router-link to="/products">Products</router-link>
        <router-link to="/loans">Loans</router-link>
        <router-link to="/shelves">Shelves</router-link>
        <router-link to="/manage-products">Manage Products</router-link>
        <router-link to="/history">History</router-link>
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