<script setup>
import { ref, onMounted } from 'vue'
import { shelfSchema } from '../validators/shelfSchema'

const shelves = ref([])
const products = ref([])
const message = ref('')
const editingId = ref(null)
const location = ref('')
const shelfSpace = ref('')
const errors = ref({})

// Shows a notice at the top of the page (scrolls there so it is always seen)
const notify = (text) => {
  message.value = text
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Safe message from the backend error response (never raw technical text)
const apiMessage = (data) =>
  typeof data?.error === 'string' ? data.error : data?.error?.message

// Turns a thrown error into a user-friendly message
const describeError = (error) =>
  error instanceof TypeError
    ? 'Cannot reach the server. Check your internet connection and try again.'
    : error.message

const loadShelves = async () => {
  try {
    const res = await fetch('/api/shelves')
    shelves.value = await res.json()
  } catch (error) {
    message.value = 'Loading failed'
  }
}

// Products are needed to tell which products use a shelf space.
// If loading fails the old list is kept; the backend still refuses to delete a shelf that is in use.
const loadProducts = async () => {
  try {
    const res = await fetch('/api/products')
    if (!res.ok) throw new Error('Loading products failed')
    products.value = await res.json()
  } catch (error) {
    // keep the previous list
  }
}

onMounted(() => {
  loadShelves()
  loadProducts()
})

// Products that are placed on this shelf space
const productsOnShelf = (shelfId) =>
  products.value.filter((p) =>
    p.ShelfProducts?.length
      ? p.ShelfProducts.some((sp) => Number(sp.shelf_id) === Number(shelfId))
      : Number(p.shelf_id) === Number(shelfId)
  )

const MAX_NAMES = 5

const inUseMessage = (shelf, list) => {
  const label = `${shelf.location} / ${shelf.shelf_space}`
  if (!list.length) return `Shelf space "${label}" cannot be deleted because it is in use.`

  const names = list.slice(0, MAX_NAMES).map((p) => p.name).join(', ')
  const more = list.length > MAX_NAMES ? ` and ${list.length - MAX_NAMES} more` : ''
  return `Shelf space "${label}" is in use by these products: ${names}${more}. Move or remove them first.`
}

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

    const data = await res.json().catch(() => ({}))

    if (!res.ok) {
      const fields = data.fields ?? data.error?.fields
      if (fields) errors.value = fields // palvelimen kenttävirheet
      throw new Error(apiMessage(data) || 'Save failed')
    }

    await loadShelves()
    resetForm()
  } catch (error) {
    message.value = describeError(error)
  }
}

const editShelf = (shelf) => {
  editingId.value = shelf.id
  location.value = shelf.location
  shelfSpace.value = shelf.shelf_space
}

const deleteShelf = async (shelf) => {
  // Refresh the product list first so the check below is up to date
  await loadProducts()

  // Block before sending anything, so no request fails and the console stays clean
  const using = productsOnShelf(shelf.id)
  if (using.length > 0) {
    notify(inUseMessage(shelf, using))
    return
  }

  try {
    const res = await fetch(`/api/shelves/${shelf.id}`, {
      method: 'DELETE'
    })

    const data = await res.json().catch(() => ({}))

    if (!res.ok) {
      // Someone placed a product on the shelf after the check
      if (res.status === 409) {
        await loadProducts()
        throw new Error(inUseMessage(shelf, productsOnShelf(shelf.id)))
      }
      throw new Error(apiMessage(data) || 'Delete failed')
    }

    await loadShelves()

    if (editingId.value === shelf.id) {
      resetForm()
    }
  } catch (error) {
    notify(describeError(error))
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

    <p v-if="message" class="notice" role="status">{{ message }}</p>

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
            <button class="danger-button" @click="deleteShelf(shelf)">Delete</button>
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

input[aria-invalid='true'] {
  border-color: var(--danger);
}

</style>