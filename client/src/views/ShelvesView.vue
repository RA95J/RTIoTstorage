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
  <section class="shelves-view">
    <header class="page-header">
      <div>
        <p class="eyebrow">Storage map</p>
        <h1>Shelves</h1>
        <p class="page-intro">Keep warehouse locations clear and easy to find.</p>
      </div>
      <span class="count-badge">{{ shelves.length }} locations</span>
    </header>

    <p v-if="message" class="notice">{{ message }}</p>

    <form class="shelf-form" @submit.prevent="saveShelf">
      <div class="field-group">
        <label for="location">Location</label>
        <input id="location" v-model="location" type="text" placeholder="e.g. Aisle 1" required />
      </div>
      <div class="field-group">
        <label for="shelf-space">Shelf space</label>
        <input id="shelf-space" v-model="shelfSpace" type="text" placeholder="e.g. A-04" required />
      </div>
      <button class="primary-button" type="submit">
        {{ editingId ? 'Update' : 'Add' }}
      </button>
      <button v-if="editingId" class="secondary-button" type="button" @click="resetForm">
        Cancel
      </button>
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
.shelves-view {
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

.notice {
  margin-bottom: 16px;
  padding: 12px 14px;
  border-radius: 8px;
  background: #fff5df;
  color: #845d14;
}

.shelf-form {
  display: flex;
  align-items: end;
  gap: 14px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.field-group {
  display: flex;
  flex: 1 1 220px;
  flex-direction: column;
  gap: 6px;
}

label {
  font-size: 0.85rem;
  font-weight: 700;
}

input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #cfd8dc;
  border-radius: 7px;
  font: inherit;
}

button {
  padding: 9px 13px;
  border-radius: 6px;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
}

.primary-button {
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

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 14px 16px;
  border-bottom: 1px solid #edf1f5;
  text-align: left;
}

th {
  background: #f7fafb;
  color: #526477;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

tbody tr:last-child td {
  border-bottom: 0;
}

tbody tr:hover {
  background: #fbfdfd;
}

.actions {
  display: flex;
  gap: 8px;
  white-space: nowrap;
}

@media (max-width: 640px) {
  .page-header {
    flex-direction: column;
  }
}
</style>