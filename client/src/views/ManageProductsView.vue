<script setup>
import { ref, computed, onMounted } from 'vue'

const shelves = ref([])
const products = ref([])
const categories = ref([])

const form = ref({
  id: null,
  name: '',
  part_number: '',
  hyperlink: '',
  manufacturer: '',
  category_id: '',
  shelf_id: '',
  quantity: ''
})

const selectedLocation = ref('')
const isEditing = ref(false)
const message = ref('')

const loadShelves = async () => {
  const res = await fetch('/api/shelves')
  shelves.value = await res.json()
}

const loadProducts = async () => {
  const res = await fetch('/api/products')
  products.value = await res.json()
}

const loadCategories = async () => {
  const res = await fetch('/api/categories')
  categories.value = await res.json()
}

const uniqueLocations = computed(() => {
  return [...new Set(shelves.value.map(shelf => shelf.location))]
})

const filteredShelves = computed(() => {
  return shelves.value.filter(shelf => shelf.location === selectedLocation.value)
})

onMounted(async () => {
  await loadShelves()
  await loadProducts()
  await loadCategories()
})

const resetForm = () => {
  form.value = {
    id: null,
    name: '',
    part_number: '',
    hyperlink: '',
    manufacturer: '',
    category_id: '',
    shelf_id: '',
    quantity: ''
  }
  selectedLocation.value = ''
  isEditing.value = false
}

const saveProduct = async () => {
  message.value = ''
  const wasEditing = isEditing.value

  const payload = {
    name: form.value.name,
    part_number: form.value.part_number,
    hyperlink: form.value.hyperlink,
    manufacturer: form.value.manufacturer,
    category_id: Number(form.value.category_id),
    shelf_id: Number(form.value.shelf_id),
    quantity: Number(form.value.quantity)
  }

  try {
    if (isEditing.value) {
      const res = await fetch(`/api/products/${form.value.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (!res.ok) {
        throw new Error('Product update failed')
      }

      message.value = 'Product updated'
    } else {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (!res.ok) {
        throw new Error('Product creation failed')
      }

      message.value = 'Product added'
    }

    await loadProducts()
    if (wasEditing) {
      window.alert('Product updated successfully')
    } else {
      resetForm()
    }
  } catch (error) {
    message.value = error.message
  }
}

const editProduct = (product) => {
  form.value = {
    id: product.id,
    name: product.name ?? '',
    part_number: product.part_number ?? '',
    hyperlink: product.hyperlink ?? '',
    manufacturer: product.manufacturer ?? '',
    category_id: product.category_id ?? '',
    shelf_id: product.shelf_id ?? '',
    quantity: product.quantity ?? ''
  }

  const shelf = shelves.value.find(s => s.id === product.shelf_id)
  selectedLocation.value = shelf ? shelf.location : ''

  isEditing.value = true
}

const deleteProduct = async (id) => {
  const confirmed = window.confirm('Are you sure you want to delete this product?')
  if (!confirmed) return

  try {
    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE'
    })

    if (!res.ok) {
      throw new Error('Product deletion failed')
    }

    message.value = 'Product deleted'
    await loadProducts()

    if (form.value.id === id) {
      resetForm()
    }
  } catch (error) {
    message.value = error.message
  }
}

const getCategoryName = (categoryId) => {
  const category = categories.value.find(c => c.id === categoryId)
  return category ? category.name : '-'
}

const getShelfLabel = (product) => {
  const shelfProduct = product.ShelfProducts?.[0]
  const shelf = shelfProduct?.Shelf ?? shelves.value.find(
    item => Number(item.id) === Number(shelfProduct?.shelf_id ?? product.shelf_id)
  )
  return shelf ? `${shelf.location} / ${shelf.shelf_space}` : '-'
}
</script>

<template>
  <section class="manage-products-page">
    <h1>Manage Products</h1>

    <p v-if="message" class="message">{{ message }}</p>

    <div class="form-card">
      <h2>{{ isEditing ? 'Edit product' : 'Add product' }}</h2>

      <form @submit.prevent="saveProduct" class="product-form">
        <div class="form-group">
          <label for="name">Name</label>
          <input id="name" v-model="form.name" type="text" required />
        </div>

        <div class="form-group">
          <label for="part_number">Part number</label>
          <input id="part_number" v-model="form.part_number" type="text" required />
        </div>

        <div class="form-group">
          <label for="manufacturer">Manufacturer</label>
          <input id="manufacturer" v-model="form.manufacturer" type="text" required />
        </div>

        <div class="form-group">
          <label for="hyperlink">Hyperlink</label>
          <input id="hyperlink" v-model="form.hyperlink" type="text" />
        </div>

        <div class="form-group">
          <label for="category_id">Category</label>
          <select id="category_id" v-model="form.category_id" required>
            <option value="" disabled>Select category</option>
            <option
              v-for="category in categories"
              :key="category.id"
              :value="category.id"
            >
              {{ category.name }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="location">Location</label>
          <select
            id="location"
            v-model="selectedLocation"
            @change="form.shelf_id = ''"
            required
          >
            <option value="" disabled>Select location</option>
            <option
              v-for="location in uniqueLocations"
              :key="location"
              :value="location"
            >
              {{ location }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="shelf_id">Shelf space</label>
          <select id="shelf_id" v-model="form.shelf_id" required>
            <option value="" disabled>Select shelf space</option>
            <option
              v-for="shelf in filteredShelves"
              :key="shelf.id"
              :value="shelf.id"
            >
              {{ shelf.shelf_space }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="quantity">Quantity</label>
          <input id="quantity" v-model="form.quantity" type="number" min="0" required />
        </div>

        <div class="form-actions">
          <button type="submit" class="primary-btn">
            {{ isEditing ? 'Update product' : 'Add product' }}
          </button>

          <button
            v-if="isEditing"
            type="button"
            class="secondary-btn"
            @click="resetForm"
          >
            Clear
          </button>
        </div>
      </form>
    </div>

    <div class="table-card">
      <h2>Product list</h2>

      <table class="product-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Part number</th>
            <th>Manufacturer</th>
            <th>Hyperlink</th>
            <th>Category</th>
            <th>Shelf</th>
            <th>Quantity</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="product in products" :key="product.id" class="product-row">
            <td data-label="ID">{{ product.id }}</td>
            <td data-label="Name">{{ product.name }}</td>
            <td data-label="Part number">{{ product.part_number }}</td>
            <td data-label="Manufacturer">{{ product.manufacturer }}</td>
            <td data-label="Hyperlink">{{ product.hyperlink || '-' }}</td>
            <td data-label="Category">{{ getCategoryName(product.category_id) }}</td>
            <td data-label="Shelf">{{ getShelfLabel(product) }}</td>
            <td data-label="Quantity">{{ product.quantity ?? 0 }}</td>
            <td class="actions">
              <button class="edit-btn" @click="editProduct(product)">
                Edit
              </button>
              <button class="delete-btn" @click="deleteProduct(product.id)">
                Delete
              </button>
            </td>
          </tr>

          <tr v-if="products.length === 0">
            <td colspan="9" class="empty-state">No products found.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.manage-products-page {
  width: min(1400px, calc(100vw - 48px));
  max-width: none;
  margin-left: 50%;
  transform: translateX(-50%);
  padding: 24px;
}

h1 {
  margin-bottom: 20px;
}

h2 {
  margin-top: 0;
}

.message {
  margin-bottom: 16px;
  padding: 10px 14px;
  background: #eef6ff;
  border: 1px solid #cfe4ff;
  color: #185ea8;
  border-radius: 8px;
}

.form-card,
.table-card {
  width: 100%;
  min-width: 0;
  background: #fff;
  border: 1px solid #e3e8ee;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
}

.product-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: 16px;
  overflow: visible;
}

.form-group {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group input,
.form-group select {
  width: 100%;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid #cfd8dc;
  border-radius: 8px;
  font-size: 1rem;
}

.form-group input[type='number'] {
  appearance: textfield;
}

.form-actions {
  grid-column: 1 / -1;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.form-actions button {
  flex: 1 1 180px;
  min-width: 0;
  min-height: 44px;
  white-space: normal;
}

.primary-btn,
.secondary-btn,
.edit-btn,
.delete-btn {
  border: none;
  border-radius: 8px;
  padding: 9px 14px;
  cursor: pointer;
  font-weight: 600;
  white-space: nowrap;
  word-break: keep-all;
  overflow-wrap: normal;
}

.primary-btn,
.edit-btn {
  background: #1976d2;
  color: white;
}

.secondary-btn {
  background: #eceff1;
  color: #37474f;
}

.delete-btn {
  background: #d32f2f;
  color: white;
}

.table-card {
  overflow: visible;
}

.product-table {
  width: 100%;
  min-width: 0;
  table-layout: fixed;
  border-collapse: collapse;
}

.product-table th,
.product-table td {
  padding: 12px;
  border-bottom: 1px solid #edf1f5;
  text-align: left;
  overflow-wrap: break-word;
  word-break: normal;
}

.product-table th {
  background: #f8fafc;
}

.actions {
  display: flex;
  gap: 8px;
}

.actions button {
  flex: 1 1 auto;
  min-width: max-content;
  white-space: nowrap;
  overflow: visible;
}

.empty-state {
  text-align: center;
  color: #777;
  padding: 24px;
}

@media (max-width: 1199px) {
  .manage-products-page {
    width: 100%;
    padding: 16px 0;
    margin-left: 0;
    transform: none;
  }

  .form-card,
  .table-card {
    padding: 16px;
    border-radius: 8px;
  }

  .product-form {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .form-group input,
  .form-group select {
    min-height: 44px;
    font-size: 16px;
  }

  .form-actions {
    flex-direction: column;
  }

  .form-actions button {
    width: 100%;
    flex-basis: auto;
  }

  .product-table th,
  .product-table td {
    padding: 10px;
  }

  .table-card {
    overflow-x: hidden;
  }

  .product-table,
  .product-table tbody,
  .product-table tr,
  .product-table td {
    display: block;
    width: 100%;
  }

  .product-table thead {
    display: none;
  }

  .product-table tr.product-row {
    margin-bottom: 12px;
    padding: 8px;
    border: 1px solid #edf1f5;
    border-radius: 8px;
    background: #fbfcfe;
  }

  .product-table td {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    border-bottom: 0;
    overflow-wrap: break-word;
    word-break: normal;
    text-align: right;
  }

  .product-table td::before {
    flex: 0 0 40%;
    color: #52606d;
    content: attr(data-label);
    font-weight: 600;
    text-align: left;
  }

  .product-table td.actions {
    display: flex;
    justify-content: stretch;
    gap: 8px;
    padding-top: 14px;
  }

  .product-table td.actions::before,
  .product-table td.empty-state::before {
    display: none;
  }

  .product-table td.actions button {
    flex: 1 1 auto;
    min-width: max-content;
    min-height: 44px;
    white-space: nowrap;
    word-break: keep-all;
    overflow-wrap: normal;
    overflow: visible;
  }

  .product-table td.empty-state {
    display: block;
    text-align: center;
  }

  .actions {
    flex-direction: row;
  }
}
</style>