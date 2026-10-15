<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'
import { getUserInfo } from '../helpers'

const users = ref([])
const loading = ref(false)
const error = ref('')
const isEditing = ref(false)
const editingUserId = ref(null)
const currentUser = ref(null)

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
    const res = await api.get('/users')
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

    await api.post('/users', payload)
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

    await api.put(`/users/${editingUserId.value}`, payload)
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
    await api.delete(`users/${id}`)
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

onMounted(async () => {
  currentUser.value = await getUserInfo()
  if (!currentUser.value) return
  await fetchUsers()
})
</script>

<template>
  <div class="user-view">
    <header class="page-header">
      <div>
        <p class="eyebrow">Access control</p>
        <h1>Users</h1>
        <p class="page-intro">Manage warehouse accounts and their permissions.</p>
      </div>
      <span class="count-badge">{{ users.length }} accounts</span>
    </header>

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

    <div v-if="!loading && users.length" class="table-wrapper">
      <table class="user-table">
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
            <button
            v-if="user.role !== 'root' && (user.role === 'user' || currentUser?.role === 'root')" 
            class="secondary-button" @click="editUser(user)">
              Edit
            </button>
            <button
            v-if="user.role !== 'root' && (user.role === 'user' || currentUser?.role === 'root')"
            class="danger-button" @click="deleteUser(user.id)">  
              Delete
            </button>
          </td>
        </tr>
      </tbody>
      </table>
    </div>

    <p v-else-if="!loading">No users found.</p>
  </div>
</template>

<style scoped>
.user-view {
  color: #24364a;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  margin-bottom: 28px;
}

.eyebrow {
  color: #187f8c;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h1 {
  margin-top: 4px;
  font-size: 2.1rem;
  font-weight: 700;
}

.page-intro {
  color: #687789;
}

.count-badge {
  border-radius: 999px;
  padding: 7px 12px;
  background: #e6f5f4;
  color: #146c76;
  font-size: 0.85rem;
  font-weight: 700;
  white-space: nowrap;
}

.form-box {
  max-width: 620px;
  margin-bottom: 28px;
  padding: 22px;
  border: 1px solid #e0e7ed;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 5px 18px rgba(36, 54, 74, 0.05);
}

.form-box h2 {
  margin-bottom: 18px;
  color: #24364a;
  font-size: 1.15rem;
  font-weight: 700;
}

.form-box form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 16px;
}

.form-box .button-row {
  grid-column: 1 / -1;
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
  padding: 10px 12px;
  border: 1px solid #cfd8dc;
  border-radius: 7px;
  font: inherit;
}

.button-row {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}

button {
  padding: 9px 13px;
  border-radius: 6px;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
}

.button-row button:first-child {
  border: 0;
  background: #187f8c;
  color: #fff;
}

.secondary-button {
  border: 1px solid #cbd7df;
  background: #fff;
  color: #3d5368;
}

.danger-button {
  border: 1px solid #edc3be;
  background: #fff6f4;
  color: #a33a30;
}

.table-wrapper {
  overflow-x: auto;
  border: 1px solid #e0e7ed;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 5px 18px rgba(36, 54, 74, 0.05);
}

.user-table {
  width: 100%;
  border-collapse: collapse;
}

.user-table th,
.user-table td {
  padding: 14px 16px;
  border-bottom: 1px solid #edf1f5;
  text-align: left;
}

.user-table th {
  background-color: #f7fafb;
  color: #526477;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.user-table tbody tr:last-child td {
  border-bottom: 0;
}

.user-table tbody tr:hover {
  background: #fbfdfd;
}

.actions {
  display: flex;
  gap: 8px;
}

.error {
  margin: 10px 0 18px;
  padding: 12px 14px;
  border: 1px solid #f1c1bb;
  border-radius: 8px;
  background: #fff5f3;
  color: #a33a30;
}

@media (max-width: 640px) {
  .page-header {
    flex-direction: column;
  }

  .form-box form {
    grid-template-columns: 1fr;
  }

  .form-box .button-row {
    grid-column: auto;
  }
}
</style>