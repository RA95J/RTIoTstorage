<script setup>
import { ref, onMounted } from 'vue'
import { shelfSchema } from '../validators/shelfSchema'

const shelves = ref([])
const message = ref('')
const editingId = ref(null)
const location = ref('')
const shelfSpace = ref('')
const errors = ref({})

const loadShelves = async () => {
  try {
    const res = await fetch('/api/shelves')
    shelves.value = await res.json()
  } catch (error) {
    message.value = 'Loading failed'
  }
}

onMounted(loadShelves)

const validate = () => {
  const result = shelfSchema.safeParse({
    location: location.value,
    shelf_space: shelfSpace.value
  })

  if (result.success) {
    errors.value = {}
    return result.data // trimmattu ja puhdistettu data
  }

  const fieldErrors = {}
  for (const issue of result.error.issues) {
    const key = issue.path[0]
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message
  }
  errors.value = fieldErrors
  return null
}

const resetForm = () => {
  editingId.value = null
  location.value = ''
  shelfSpace.value = ''
  errors.value = {}
}

const saveShelf = async () => {
  message.value = ''

  const payload = validate()
  if (!payload) return

  const url = editingId.value ? `/api/shelves/${editingId.value}` : '/api/shelves'
  const method = editingId.value ? 'PUT' : 'POST'

  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    const data = await res.json()

    if (!res.ok) {
      if (data.fields) errors.value = data.fields // palvelimen kenttävirheet
      throw new Error(data.error || 'Save failed')
    }

    await loadShelves()
    resetForm()
  } catch (error) {
    message.value = error.message
  }
}

const editShelf = (shelf) => {
  editingId.value = shelf.id
  location.value = shelf.location
  shelfSpace.value = shelf.shelf_space
}

const deleteShelf = async (id) => {
  try {
    const res = await fetch(`/api/shelves/${id}`, {
      method: 'DELETE'
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.error || 'Delete failed')
    }

    await loadShelves()

    if (editingId.value === id) {
      resetForm()
    }
  } catch (error) {
    message.value = error.message
  }
}
</script>

<template>
  <section class="shelves-view">
    <header class="page-header">
      <div>
        <h1>Manage Locations</h1>
        <p class="p">Add, edit, or delete shelf locations in the warehouse.</p>
      </div>
      <span class="count-badge">{{ shelves.length }} locations</span>
    </header>

    <p v-if="message" class="notice">{{ message }}</p>

    <form class="shelf-form" novalidate @submit.prevent="saveShelf">
      <div class="field-group">
        <label for="location">Location</label>
        <input
          id="location" v-model="location" type="text" placeholder="f1005"
          maxlength="20" :aria-invalid="!!errors.location"
          aria-describedby="location-error"
        />
        <p v-if="errors.location" id="location-error" class="field-error">{{ errors.location }}</p>
      </div>

      <div class="field-group">
        <label for="shelf-space">Shelf space</label>
        <input
          id="shelf-space" v-model="shelfSpace" type="text" placeholder="a6"
          maxlength="20" :aria-invalid="!!errors.shelf_space"
          aria-describedby="shelf-space-error"
        />
        <p v-if="errors.shelf_space" id="shelf-space-error" class="field-error">{{ errors.shelf_space }}</p>
      </div>

      <button class="primary-button" type="submit">{{ editingId ? 'Update' : 'Add' }}</button>
      <button v-if="editingId" class="secondary-button" type="button" @click="resetForm">Cancel</button>
    </form>

    <div class="table-wrapper">
      <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Location</th>
          <th>Shelf space</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="shelf in shelves" :key="shelf.id">
          <td>{{ shelf.id }}</td>
          <td>{{ shelf.location }}</td>
          <td>{{ shelf.shelf_space }}</td>
          <td class="actions">
            <button class="secondary-button" @click="editShelf(shelf)">Edit</button>
            <button class="danger-button" @click="deleteShelf(shelf.id)">Delete</button>
          </td>
        </tr>
      </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>

.shelf-form {
  display: flex;
  align-items: flex-end;
  gap: var(--spacing-md, 1rem);
  margin-bottom: var(--spacing-lg, 1.5rem);
  flex-wrap: wrap;
}

.field-group {
  display: flex;
  flex: 1 1 220px;
  flex-direction: column;
  gap: var(--spacing-sm, 0.5rem);
}

.shelf-form button {
  padding: 0.6rem 1.2rem;
  height: 42px;
}

.notice {
  margin-bottom: var(--spacing-md, 1rem);
  padding: 0.75rem var(--spacing-md, 1rem);
  border-radius: var(--radius, 8px);
  background: #fff5df;
  color: #845d14;
  font-weight: 500;
  font-size: 0.95rem;
}

.actions {
  display: flex;
  gap: var(--spacing-sm, 0.5rem);
  justify-content: flex-end;
}

.field-error {
  font-size: 0.8rem;
  color: var(--danger-text);
  font-weight: 600;
}

input[aria-invalid='true'] {
  border-color: var(--danger);
}

</style>