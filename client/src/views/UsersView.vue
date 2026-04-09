<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const users = ref([])
const loading = ref(false)
const error = ref('')
const isEditing = ref(false)
const editingUserId = ref(null)

const form = ref({
  username: '',
  email: '',
  password: '',
  role: 'user'
})

const fetchUsers = async () => {
  loading.value = true
  error.value = ''

  try {
    const res = await axios.get('/api/users')
    users.value = res.data
  } catch (err) {
    console.error('Error fetching users:', err)
    error.value = err.response?.data?.message || 'Failed to fetch users.'
  } finally {
    loading.value = false
  }
}

const createUser = async () => {
  error.value = ''

  try {
    const payload = {
      username: form.value.username,
      email: form.value.email,
      password: form.value.password,
      role: form.value.role
    }

    await axios.post('/api/users', payload)
    resetForm()
    fetchUsers()
  } catch (err) {
    console.error('Error creating user:', err)
    error.value = err.response?.data?.message || 'Failed to create user.'
  }
}

const editUser = (user) => {
  isEditing.value = true
  editingUserId.value = user.id

  form.value.username = user.username
  form.value.email = user.email
  form.value.password = ''
  form.value.role = user.role
}

const updateUser = async () => {
  error.value = ''

  try {
    const payload = {
      username: form.value.username,
      email: form.value.email,
      role: form.value.role
    }

    if (form.value.password) {
      payload.password = form.value.password
    }

    await axios.put(`/api/users/${editingUserId.value}`, payload)
    resetForm()
    fetchUsers()
  } catch (err) {
    console.error('Error updating user:', err)
    error.value = err.response?.data?.message || 'Failed to update user.'
  }
}

const deleteUser = async (id) => {
  const confirmed = window.confirm('Are you sure you want to delete this user?')
  if (!confirmed) return

  error.value = ''

  try {
    await axios.delete(`/api/users/${id}`)
    fetchUsers()
  } catch (err) {
    console.error('Error deleting user:', err)
    error.value = err.response?.data?.message || 'Failed to delete user.'
  }
}

const resetForm = () => {
  isEditing.value = false
  editingUserId.value = null

  form.value = {
    username: '',
    email: '',
    password: '',
    role: 'user'
  }
}

onMounted(() => {
  fetchUsers()
})
</script>

<template>
  <div class="user-view">
    <h1>Users</h1>

    <div class="form-box">
      <h2>{{ isEditing ? 'Edit User' : 'Add User' }}</h2>

      <form @submit.prevent="isEditing ? updateUser() : createUser()">
        <div class="form-group">
          <label for="username">Username</label>
          <input id="username" v-model="form.username" type="text" required />
        </div>

        <div class="form-group">
          <label for="email">Email</label>
          <input id="email" v-model="form.email" type="email" required />
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            :required="!isEditing"
          />
        </div>

        <div class="form-group">
          <label for="role">Role</label>
          <select id="role" v-model="form.role" required>
            <option value="user">user</option>
            <option value="admin">admin</option>
          </select>
        </div>

        <div class="button-row">
          <button type="submit">
            {{ isEditing ? 'Save Changes' : 'Add User' }}
          </button>

          <button v-if="isEditing" type="button" @click="resetForm">
            Cancel
          </button>
        </div>
      </form>
    </div>

    <p v-if="loading">Loading users...</p>
    <p v-if="error" class="error">{{ error }}</p>

    <table v-if="!loading && users.length" class="user-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Username</th>
          <th>Email</th>
          <th>Role</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="user in users" :key="user.id">
          <td>{{ user.id }}</td>
          <td>{{ user.username }}</td>
          <td>{{ user.email }}</td>
          <td>{{ user.role }}</td>
          <td class="actions">
            <button @click="editUser(user)">Edit</button>
            <button @click="deleteUser(user.id)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>

    <p v-else-if="!loading">No users found.</p>
  </div>
</template>

<style scoped>
.user-view {
  padding: 20px;
}

.form-box {
  border: 1px solid #ccc;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 24px;
  max-width: 500px;
}

.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 12px;
}

.form-group label {
  margin-bottom: 4px;
  font-weight: 600;
}

.form-group input,
.form-group select {
  padding: 8px;
  font-size: 14px;
}

.button-row {
  display: flex;
  gap: 10px;
  margin-top: 12px;
}

.user-table {
  width: 100%;
  border-collapse: collapse;
}

.user-table th,
.user-table td {
  border: 1px solid #ccc;
  padding: 10px;
  text-align: left;
}

.user-table th {
  background-color: #f4f4f4;
}

.actions {
  display: flex;
  gap: 8px;
}

.error {
  color: red;
  margin: 10px 0;
}
</style>