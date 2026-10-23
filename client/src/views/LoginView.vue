<script setup>
// import { ref } from 'vue'
// import { useRouter } from 'vue-router'
// //import axios from 'axios'
// import api from '../api'
// const router = useRouter()

// const username = ref('')
// const password = ref('')
// const error = ref('')
// const loading = ref(false)

// const login = async () => {
//   error.value = ''
//   loading.value = true

//   try {
//     const res = await api.post('/auth/login', {
//       username: username.value,
//       password: password.value
//     })

//     const user = res.data.user

//     localStorage.setItem('user', JSON.stringify(user))
//     localStorage.setItem('userId', user.id)
//     localStorage.setItem('role', user.role)

//     window.dispatchEvent(new Event('storage'))

//     if (user.role === 'admin') {
//       router.push('/manage-products')
//     } else {
//       router.push('/products')
//     }
//   } catch (err) {
//     console.error('Login error:', err)
//     error.value = err.response?.data?.message || 'Login failed'
//   } finally {
//     loading.value = false
//   }
// }
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api'
import { user } from '../helpers'

const router = useRouter()

const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

const login = async () => {
  error.value = ''
  loading.value = true

  try {
    const res = await api.post('/auth/login', {
      username: username.value,
      password: password.value
    })

    user.value = res.data.user

    router.push(user.value.role === 'admin' ? '/manage-products' : '/products')
  } catch (err) {
    console.error('Login error:', err)
    error.value = err.response?.data?.message || 'Login failed'
  } finally {
    loading.value = false
  }
}

</script>

<template>
  <div class="login-page">
    <form class="login-card" @submit.prevent="login">
      <h1>Login</h1>

      <p v-if="error" class="error">{{ error }}</p>

      <div class="form-group">
        <label for="username">Username</label>
        <input
          id="username"
          v-model="username"
          type="text"
          placeholder="Enter username"
          required
        />
      </div>

      <div class="form-group">
        <label for="password">Password</label>
        <input
          id="password"
          v-model="password"
          type="password"
          placeholder="Enter password"
          required
        />
      </div>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Logging in...' : 'Login' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.login-page {
  min-height: calc(100vh - 80px);
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-card {
  width: 100%;
  max-width: 380px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 12px;
  padding: 28px;
}

h1 {
  margin-top: 0;
  margin-bottom: 24px;
  text-align: center;
}

.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 16px;
}

label {
  margin-bottom: 6px;
  font-weight: 600;
}

input {
  padding: 10px 12px;
  border: 1px solid #ccc;
  border-radius: 8px;
}

button {
  width: 100%;
  padding: 11px;
  border: none;
  border-radius: 8px;
  background: #24364a;
  color: white;
  font-weight: 600;
  cursor: pointer;
}

button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.error {
  color: #d32f2f;
  margin-bottom: 16px;
  text-align: center;
}
</style>