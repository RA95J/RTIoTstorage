<script setup>
import { ref, onMounted } from 'vue'

const shelves = ref([])
const message = ref('')
const editingId = ref(null)

const location = ref('')
const shelfSpace = ref('')

const loadShelves = async () => {
  try {
    const res = await fetch('/api/shelves')
    shelves.value = await res.json()
  } catch (error) {
    message.value = 'Loading failed'
  }
}

onMounted(loadShelves)

const resetForm = () => {
  editingId.value = null
  location.value = ''
  shelfSpace.value = ''
}

const saveShelf = async () => {
  message.value = ''

  const payload = {
    location: location.value,
    shelf_space: shelfSpace.value
  }

  const url = editingId.value
    ? `/api/shelves/${editingId.value}`
    : '/api/shelves'

  const method = editingId.value ? 'PUT' : 'POST'

  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    const data = await res.json()

    if (!res.ok) {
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
  <section>
    <h1>Shelves</h1>

    <p v-if="message">{{ message }}</p>

    <form @submit.prevent="saveShelf">
      <input v-model="location" type="text" placeholder="Location" required />
      <input v-model="shelfSpace" type="text" placeholder="Shelf space" required />
      <button type="submit">
        {{ editingId ? 'Update' : 'Add' }}
      </button>
      <button v-if="editingId" type="button" @click="resetForm">
        Cancel
      </button>
    </form>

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
          <td>
            <button @click="editShelf(shelf)">Edit</button>
            <button @click="deleteShelf(shelf.id)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
section {
  padding: 16px;
}

form {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

input,
button {
  padding: 8px;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  border: 1px solid #ccc;
  padding: 8px;
  text-align: left;
}
</style>