<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'
import {auth} from '../auth'
import { buildUserSchema } from '../validators/userSchema'

const users = ref([])
const loading = ref(false)
const error = ref('')
const isEditing = ref(false)
const editingUserId = ref(null)
const fieldErrors = ref({})

// Palauttaa siistityn datan tai null, jos jokin kenttä on virheellinen
const validateForm = () => {
  const result = buildUserSchema(isEditing.value).safeParse(form.value)
  fieldErrors.value = {}

  if (result.success) return result.data

  for (const issue of result.error.issues) {
    const field = issue.path[0]
    if (!fieldErrors.value[field]) fieldErrors.value[field] = issue.message
  }
  return null
}


const form = ref({
  username: '',
  email: '',
  password: '',
  repeatPassword: '',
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

  const data = validateForm()
  if (!data) return

  try {
    await api.post('/users', data)
    resetForm()
    fetchUsers()
  } catch (err) {
    console.error('Error creating user:', err)
    error.value = err.response?.data?.message || 'Failed to create user.'
  }
}

const editUser = (user) => {
  fieldErrors.value = {}
  isEditing.value = true
  editingUserId.value = user.id

  form.value.username = user.username
  form.value.email = user.email
  form.value.password = ''
  form.value.role = user.role
}

const updateUser = async () => {
  error.value = ''

  const data = validateForm()
  if (!data) return

  try {
    const payload = {
      username: data.username,
      email: data.email,
      role: data.role
    }

    if (data.password) payload.password = data.password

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
    const serverMessage = err.response?.data?.message || ''

    // Tarkistetaan onko syynä lainat (vierasavain), jolloin ei tulosteta konsoliin virhettä
    if (
      err.response?.status === 400 ||
      serverMessage.includes('foreign key constraint') ||
      serverMessage.includes('fk_loan_user1')
    ) {
      error.value = 'User cannot be deleted because they have active or past loans.'
      // Tai suomeksi: 'Käyttäjää ei voi poistaa, koska sillä on lainoja.'
    } else {
      console.error('Error deleting user:', err)
      error.value = serverMessage || 'Failed to delete user.'
    }
  }
}


const resetForm = () => {
  isEditing.value = false
  editingUserId.value = null
  fieldErrors.value = {}

  form.value = {
    username: '',
    email: '',
    password: '',
    repeatPassword: '',
    role: 'user'
  }
}

const validateRepeat = (value) => {
  const password = form.value.password

  fieldErrors.value.repeatPassword =
    !password && !value   ? '' :                           // ei salasanaa, ei virhettä
    !value                ? 'Please repeat your password.' :
    value !== password    ? 'Passwords do not match.' :
    ''
}

const submit = () => {
  fieldErrors.value = {}            // clear old errors first
  console.log(fieldErrors)
  if (isEditing.value) {
    validateRepeat(form.value.repeatPassword)
    if (fieldErrors.value.repeatPassword) return
    updateUser()
  } else {
    createUser()
  }
}

onMounted(async () => {
  auth.user.value = await fetchUsers()
  if (!auth.user.value) return
  await fetchUsers()
})
</script>

<template>
  <div class="user-view">
    <header class="page-header">
      <div>
        <h1>Users</h1>
        <p class="p">Manage users and their permissions.</p>
      </div>
      <span class="count-badge">{{ users.length }} accounts</span>
    </header>

    <div class="form-box">
      <h2>{{ isEditing ? 'Edit User' : 'Add User' }}</h2>

      <form @submit.prevent="submit">
        <div class="form-group">
          <label for="username">Username</label>
          <input id="username" v-model="form.username" type="text"
                :class="{ invalid: fieldErrors.username }" />
          <p v-if="fieldErrors.username" class="field-error">{{ fieldErrors.username }}</p>
        </div>

        <div class="form-group">
          <label for="email">Email</label>
          <input id="email" v-model="form.email" type="email"
                :class="{ invalid: fieldErrors.email }" />
          <p v-if="fieldErrors.email" class="field-error">{{ fieldErrors.email }}</p>
        </div>

        <div class="form-group" v-show="isEditing">
          <label for="password">Password</label>
          <input id="password" v-model="form.password" type="password"
                :class="{ invalid: fieldErrors.password }" />
          <p v-if="fieldErrors.password" class="field-error">{{ fieldErrors.password }}</p>
        </div>

        <div class="form-group" v-show="isEditing">
          <label for="repeatPassword">Repeat password</label>
          <input id="repeatPassword" v-model="form.repeatPassword" type="password"
                :class="{ invalid: fieldErrors.repeatPassword }" />
          <p v-if="fieldErrors.repeatPassword" class="field-error">
            {{ fieldErrors.repeatPassword }}
          </p>
        </div>

        <div class="form-group">
          <label for="role">Role</label>
          <select id="role" v-model="form.role" :class="{ invalid: fieldErrors.role }">
            <option value="user">user</option>
            <option value="admin">admin</option>
          </select>
          <p v-if="fieldErrors.role" class="field-error">{{ fieldErrors.role }}</p>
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
            v-if="user.role !== 'root' && (user.role === 'user' || auth.user?.role === 'root')" 
            class="secondary-button" @click="editUser(user)">
              Edit
            </button>
            <button
            v-if="user.role !== 'root' && (user.role === 'user' || auth.user?.role === 'root')"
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
/* Käyttäjälomakkeen uniikki asettelu (Valkoinen taustalaatikko grid-sarakkeilla) */
.form-box {
  background-color: var(--bg-card, #fff);
  padding: var(--spacing-lg, 1.5rem);
  border-radius: var(--radius, 8px);
  border: 1px solid var(--border-color, #cbd5e1);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  margin-bottom: var(--spacing-lg, 1.5rem);
  max-width: 620px;
}

.form-box h2 {
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: var(--spacing-md, 1rem);
}

.form-box form {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--spacing-md, 1rem);
}

@media (min-width: 550px) {
  .form-box form {
    grid-template-columns: repeat(2, 1fr); /* Kaksi palstaa rinnakkain tabletilla/koneella */
  }
  .form-box .button-row {
    grid-column: span 2; /* Painikerivi ottaa täyden leveyden */
  }
}

.button-row {
  display: flex;
  gap: var(--spacing-sm, 0.5rem);
  margin-top: var(--spacing-sm, 0.5rem);
}

/* Linjataan lomakkeen omat painikkeet globaaleiksi tyyleiksi */
.button-row button {
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  padding: 0.6rem 1.2rem;
  border-radius: var(--radius, 8px);
  cursor: pointer;
  transition: background-color 0.2s;
  border: none;
}

.button-row button[type="submit"] {
  background-color: var(--primary, #42b883);
  color: white;
}
.button-row button[type="submit"]:hover {
  background-color: var(--primary-hover, #33a06f);
}

.button-row button[type="button"] {
  border: 1px solid var(--border-color, #cbd5e1);
  background-color: transparent;
  color: var(--text-main, #1e293b);
}
.button-row button[type="button"]:hover {
  background-color: #f8fafc;
}

.actions {
  display: flex;
  gap: var(--spacing-sm, 0.5rem);
}

.field-error {
  color: #dc2626;
  font-size: 0.85rem;
  margin-top: 0.25rem;
}

.form-box input.invalid,
.form-box select.invalid {
  border-color: #dc2626;
}
.error {
  background-color: #fef2f2;
  color: #991b1b;
  border: 1px solid #fecaca;
  border-left: 4px solid #dc2626;
  padding: 0.75rem 1rem;
  border-radius: var(--radius, 6px);
  font-size: 0.9rem;
  font-weight: 500;
  margin-bottom: 1rem;
}
</style>